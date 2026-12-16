import { JSDOM } from 'jsdom';
import { onTestFinished, vi } from 'vitest';

export function openDom(path) {
  const { window } = new JSDOM('', {
    url: new URL(path, 'https://example.test').href,
  });

  vi.stubGlobal('window', window);
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('history', window.history);
  vi.stubGlobal('localStorage', window.localStorage);
  vi.stubGlobal('CustomEvent', window.CustomEvent);

  onTestFinished(() => {
    window.close();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  return window;
}
