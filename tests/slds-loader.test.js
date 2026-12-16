import { expect, onTestFinished, test, vi } from 'vitest';
import { openDom } from './dom.js';

test('a stylesheet failure falls back to SLDS 2 and a later switch can retry', async () => {
  vi.resetModules();
  const window = openDom('/');
  // The DOM does not fetch stylesheets. Deliver their load and error events here.
  let failLegacyStylesheet = true;
  const observer = new window.MutationObserver(records => {
    for (const { addedNodes } of records) {
      for (const node of addedNodes) {
        if (!(node instanceof window.HTMLLinkElement) || node.rel !== 'stylesheet') continue;
        const isLegacyStylesheet = node.href.includes('salesforce-lightning-design-system');
        const outcome = isLegacyStylesheet && failLegacyStylesheet ? 'error' : 'load';
        node.dispatchEvent(new window.Event(outcome));
      }
    }
  });
  observer.observe(window.document.head, { childList: true });
  onTestFinished(() => observer.disconnect());

  const loader = await import('../src/build/slds-loader.ts');
  const changes = [];
  window.addEventListener(loader.SLDS_VERSION_CHANGE, event => changes.push(event.detail));

  window.localStorage.setItem('slds-ui-slds-version', '1');
  await loader.initSldsFromStorage();
  expect(loader.activeSLDSVersion()).toBe(2);

  window.localStorage.setItem('slds-ui-slds-version', '2');
  await loader.setSLDSVersion(1);
  expect(loader.activeSLDSVersion()).toBe(2);
  expect(window.localStorage.getItem('slds-ui-slds-version')).toBe('2');
  expect(changes).toEqual([]);

  failLegacyStylesheet = false;
  await loader.setSLDSVersion(1);
  expect(loader.activeSLDSVersion()).toBe(1);
  expect(window.localStorage.getItem('slds-ui-slds-version')).toBe('1');
  expect(changes).toEqual([1]);
});
