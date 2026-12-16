import { afterEach, describe, expect, test, vi } from 'vitest';
import { getAppById } from '../src/apps.config.ts';
import { openDom } from './dom.js';

const routingModes = [
  { name: 'path', env: '', href: path => path },
  { name: 'hash', env: 'hash', href: path => `/kit/#${path}` },
];

async function openRouter(mode, path) {
  vi.resetModules();
  vi.stubEnv('VITE_ROUTER_MODE', mode.env);
  const window = openDom(mode.href(path));
  return { window, router: await import('../src/router.ts') };
}

afterEach(() => vi.unstubAllEnvs());

describe.each(routingModes)('$name routing', (mode) => {
  test('keeps queries in the URL and avoids redundant Back entries', async () => {
    const { router, window } = await openRouter(mode, '/console');
    const initialLength = window.history.length;
    const contacts = router.linkHref('/contacts?search=A');
    const expectedHref = new URL(mode.href('/console/contacts?search=A'), window.location.origin).href;

    expect(new URL(contacts, window.location.href).href).toBe(expectedHref);
    router.navigate('/contacts?search=A');
    expect(router.getCurrentRoute().component).toBe('page-contacts');
    expect(window.location.href).toBe(expectedHref);

    router.navigate('/contacts?search=A');
    expect(window.history.length).toBe(initialLength + 1);

    router.navigate('/icons', { replace: true });
    expect(window.location.href).toBe(new URL(mode.href('/console/icons'), window.location.origin).href);
    expect(window.history.length).toBe(initialLength + 1);
  });

  test('restores the saved app at the root without losing the query', async () => {
    const { router, window } = await openRouter(mode, '/?campaign=x');
    window.localStorage.setItem('shell-current-app', 'console');
    const initialLength = window.history.length;
    let route;
    router.subscribe(value => { route = value; });

    const expected = mode.href(`${getAppById('console').defaultPath}?campaign=x`);
    expect(window.location.href).toBe(new URL(expected, window.location.origin).href);
    expect(window.history.length).toBe(initialLength);
    expect(route.app).toBe('console');
  });

  test('leaves an unknown deep link in the address bar', async () => {
    const { router, window } = await openRouter(mode, '/typo');
    window.localStorage.setItem('shell-current-app', 'console');
    const initialHref = window.location.href;
    let route;
    router.subscribe(value => { route = value; });

    expect(window.location.href).toBe(initialHref);
    expect(route).toMatchObject({ notFound: true, app: null });
  });

  test('keeps the app on missing pages and restores the route and title on Back', async () => {
    const { router, window } = await openRouter(mode, '/console/missing');
    let route;
    router.subscribe(value => { route = value; });

    expect(route).toMatchObject({ notFound: true, app: 'console' });
    expect(window.document.title).toBe('Page Not Found');

    router.navigate('/builder/contacts');
    expect(route.component).toBe('page-builder');

    router.navigate('/console/contacts/42');
    expect(route.params).toEqual({ id: '42' });
    expect(window.document.title).toBe('Contact 42');

    vi.useFakeTimers();
    window.history.back();
    await vi.runAllTimersAsync();
    expect(route.component).toBe('page-builder');
    expect(window.document.title).toBe('Builder');
  });
});

test('leaves modified clicks and downloads to the browser', async () => {
  const { router, window } = await openRouter(routingModes[0], '/console');
  const anchor = window.document.createElement('a');
  const handled = [];
  anchor.addEventListener('click', event => handled.push(router.shouldHandleLink(event)));

  anchor.dispatchEvent(new window.MouseEvent('click'));
  anchor.dispatchEvent(new window.MouseEvent('click', { metaKey: true }));
  anchor.download = 'contacts.csv';
  anchor.dispatchEvent(new window.MouseEvent('click'));

  expect(handled).toEqual([true, false, false]);
});

test('rejects destinations outside the app and leaves the current route in place', async () => {
  const { router, window } = await openRouter(routingModes[0], '/console');
  const initialHref = window.location.href;
  expect(() => router.navigate('https://example.test')).toThrow('Expected an internal route path');
  expect(window.location.href).toBe(initialHref);
});

test('shows Not Found when a malformed hash is entered', async () => {
  const { router, window } = await openRouter(routingModes[1], '/console');
  let route;
  router.subscribe(value => { route = value; });

  vi.useFakeTimers();
  window.location.hash = '//console/contacts';
  await vi.runAllTimersAsync();
  expect(route).toMatchObject({ notFound: true, app: null });
});
