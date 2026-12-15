import type { SldsVersion, EventDetails } from '../events';
/**
 * SLDS global stylesheets are loaded as <link rel="stylesheet"> tags.
 * Asset URLs use `new URL(..., import.meta.url)` so Vite emits hashed files and
 * rewrites nested `url(...)` without the css?url → transform-only Rollup parse path
 * that breaks when vite-plugin-lwc sits between vite:css and vite:css-post.
 *
 * The active sheet is toggled via the link's media attribute:
 *   - media="" / "all"  → applied
 *   - media="not all"   → fetched but not applied (when both links exist)
 *
 * SLDS 2 is always loaded on startup. SLDS 1 is lazy-loaded when the user selects it
 * or when localStorage says the last session used SLDS 1 (see initSldsFromStorage).
 */

const slds2CssUrl = new URL(
    '../../node_modules/@salesforce-ux/design-system-2/dist/css/bundled/slds2.cosmos.css',
    import.meta.url
).href;

const STORAGE_KEY_SLDS_VERSION = 'slds-ui-slds-version';
export const SLDS_VERSION_CHANGE = 'starter-kit-slds-version-change';

const SLDS2_KEY = 'slds-plus';
const SLDS1_KEY = 'salesforce-lightning-design-system';

let slds1UrlPromise: Promise<string | null> | null = null;
let requestedVersion;
const stylesReady = new WeakMap();

function getLink(key) {
    return document.querySelector<HTMLLinkElement>(`link[data-slds="${key}"]`);
}

function ensureLink(key, href, media = 'not all') {
    let link = getLink(key);
    if (!link) {
        link = document.createElement('link');
        link.rel = 'stylesheet';
        link.media = media;
        link.setAttribute('data-slds', key);
        link.href = href;
        stylesReady.set(link, new Promise((resolve) => {
            link.addEventListener('load', () => resolve(true), { once: true });
            link.addEventListener('error', () => resolve(false), { once: true });
        }));
        document.head.appendChild(link);
    } else if (href && link.getAttribute('href') !== href) {
        link.href = href;
    }
    return link;
}

/**
 * Resolves the SLDS1 CSS asset URL and ensures a <link> exists.
 * @returns {Promise<HTMLLinkElement | null>}
 */
export function ensureSlds1Loaded() {
    if (!slds1UrlPromise) {
        slds1UrlPromise = import('./slds/slds1-url.ts')
            .then((module) => module.default)
            .catch(() => {
                slds1UrlPromise = null;
                return null;
            });
    }
    return slds1UrlPromise.then((href) => href ? ensureLink(SLDS1_KEY, href) : null);
}

/**
 * Bootstrap: insert SLDS2, then load SLDS1 only if storage requests version 1.
 * Call from src/index.ts before mounting LWC (top-level await).
 */
export async function initSldsFromStorage() {
    const version = localStorage.getItem(STORAGE_KEY_SLDS_VERSION) === '1' ? 1 : 2;
    const slds2 = ensureLink(SLDS2_KEY, slds2CssUrl, version === 2 ? 'all' : 'not all');
    const active = (version === 1 && await ensureSlds1Loaded()) || slds2;
    active.media = 'all';
    if (!await stylesReady.get(active) && active !== slds2) {
        active.remove();
        slds2.media = 'all';
        await stylesReady.get(slds2);
    }
}

export async function setSLDSVersion(version: SldsVersion) {
    requestedVersion = version;
    if (version === activeSLDSVersion()) return;

    const next = version === 1 ? await ensureSlds1Loaded() : ensureLink(SLDS2_KEY, slds2CssUrl);
    if (!next || !await stylesReady.get(next)) {
        next?.remove();
        return;
    }
    if (requestedVersion !== version || version === activeSLDSVersion()) return;

    const previous = getLink(version === 1 ? SLDS2_KEY : SLDS1_KEY);
    if (previous) previous.media = 'not all';
    next.media = 'all';
    localStorage.setItem(STORAGE_KEY_SLDS_VERSION, String(version));
    window.dispatchEvent(new CustomEvent<EventDetails['starter-kit-slds-version-change']>(SLDS_VERSION_CHANGE, { detail: version }));
}

export function activeSLDSVersion() {
    const slds2 = getLink(SLDS2_KEY);
    return slds2 && slds2.media !== 'not all' ? 2 : 1;
}

export function preloadSlds1() {
    ensureSlds1Loaded();
}
