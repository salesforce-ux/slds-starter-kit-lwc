import ts from 'typescript';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

async function setup({ failImport = false, failStylesheet = false } = {}) {
    const links = new Map();
    const storage = new Map([['slds-ui-slds-version', '1']]);
    const window = new EventTarget();

    class Stylesheet extends EventTarget {
        setAttribute(name, value) {
            this[name] = value;
        }

        remove() {
            links.delete(this['data-slds']);
        }
    }

    const context = vm.createContext({
        URL,
        CustomEvent,
        document: {
            querySelector(selector) {
                return links.get(selector.split('"')[1]);
            },
            createElement: () => new Stylesheet(),
            head: {
                appendChild(link) {
                    const name = link['data-slds'];
                    links.set(name, link);
                    const shouldFail = failStylesheet && name === 'salesforce-lightning-design-system';
                    queueMicrotask(() => link.dispatchEvent(new Event(shouldFail ? 'error' : 'load')));
                },
            },
        },
        localStorage: {
            getItem: (key) => storage.get(key),
            setItem: (key, value) => storage.set(key, value),
        },
        window,
    });
    const filename = new URL('../src/build/slds-loader.ts', import.meta.url);
    const { outputText } = ts.transpileModule(await readFile(filename, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    const module = new vm.SourceTextModule(outputText, {
        context,
        initializeImportMeta: (meta) => { meta.url = filename.href; },
        async importModuleDynamically() {
            if (failImport) throw new Error('SLDS 1 URL module unavailable');
            const asset = new vm.SyntheticModule(['default'], () => {
                asset.setExport('default', '/slds1.css');
            }, { context });
            await asset.link(() => {});
            await asset.evaluate();
            return asset;
        },
    });
    await module.link(() => {});
    await module.evaluate();

    return {
        loader: module.namespace,
        storage,
        window,
        restoreStylesheet: () => { failStylesheet = false; },
        restoreImport: () => { failImport = false; },
    };
}

test('an unavailable SLDS 1 stylesheet keeps SLDS 2 active and can be retried', async () => {
    const { loader, storage, window, restoreStylesheet } = await setup({ failStylesheet: true });
    const { SLDS_VERSION_CHANGE, activeSLDSVersion, initSldsFromStorage, setSLDSVersion } = loader;
    const changed = [];
    window.addEventListener(SLDS_VERSION_CHANGE, (event) => changed.push(event.detail));
    await initSldsFromStorage();
    assert.equal(activeSLDSVersion(), 2);

    storage.set('slds-ui-slds-version', '2');
    await setSLDSVersion(1);
    assert.equal(activeSLDSVersion(), 2);
    assert.equal(storage.get('slds-ui-slds-version'), '2');
    assert.deepEqual(changed, []);

    restoreStylesheet();
    await setSLDSVersion(1);
    assert.equal(activeSLDSVersion(), 1);
    assert.equal(storage.get('slds-ui-slds-version'), '1');
    assert.deepEqual(changed, [1]);
});

test('an unavailable SLDS 1 helper keeps SLDS 2 active and can be retried', async () => {
    const { loader, storage, restoreImport } = await setup({ failImport: true });
    await loader.initSldsFromStorage();
    assert.equal(loader.activeSLDSVersion(), 2);

    await loader.setSLDSVersion(1);
    assert.equal(loader.activeSLDSVersion(), 2);

    restoreImport();
    await loader.setSLDSVersion(1);
    assert.equal(loader.activeSLDSVersion(), 1);
    assert.equal(storage.get('slds-ui-slds-version'), '1');
});
