import type { AppConfig } from './contracts';
import { internalApps, internalPages } from './internalFeatures.ts';

export const APP_STORAGE_KEY = 'shell-current-app';

export const apps: AppConfig[] = [
  {
    id: 'standard',
    label: 'Standard App',
    variant: 'standard',
    icon: 'utility:home',
    pathPrefix: '/app',
    defaultPath: '/app',
    pages: ['home', 'icons', 'contacts'],
  },
  {
    id: 'console',
    label: 'Console App',
    variant: 'console',
    icon: 'utility:layout',
    pathPrefix: '/console',
    defaultPath: '/console',
    pages: ['home', 'icons', 'contacts'],
  },
  {
    id: 'builder',
    label: 'Builder',
    variant: 'builder',
    icon: 'utility:builder',
    pathPrefix: '/builder',
    defaultPath: '/builder',
    pages: [],
  },
  ...internalApps,
];

for (const pages of internalPages) {
  for (const app of apps) {
    const placement = pages[app.id];
    if (!placement) continue;
    if (Array.isArray(placement)) {
      app.pages.push(...placement);
      continue;
    }
    const after = app.pages.indexOf(placement.after);
    app.pages.splice(after === -1 ? app.pages.length : after + 1, 0, ...placement.items);
  }
}

export const DEFAULT_APP_ID = 'standard';

export function getAppById(id: string) {
  return apps.find((a) => a.id === id) ?? null;
}

export function getAppForPath(logicalPath: string) {
  if (!logicalPath) return null;
  const sorted = [...apps].sort(
    (a, b) => b.pathPrefix.length - a.pathPrefix.length
  );
  for (const app of sorted) {
    if (
      logicalPath === app.pathPrefix ||
      logicalPath.startsWith(`${app.pathPrefix}/`)
    ) {
      return app;
    }
  }
  return null;
}

export function stripAppPrefix(logicalPath: string, app: AppConfig | null) {
  if (!app) return logicalPath;
  if (logicalPath === app.pathPrefix) return '/';
  if (logicalPath.startsWith(`${app.pathPrefix}/`)) {
    return logicalPath.slice(app.pathPrefix.length);
  }
  return logicalPath;
}

export function withAppPrefix(logicalPath: string, app: AppConfig | null) {
  if (!app) return logicalPath;
  if (logicalPath === '/' || !logicalPath) return app.pathPrefix;
  return `${app.pathPrefix}${logicalPath}`;
}

export function getPersistedAppId() {
  try {
    const stored = localStorage.getItem(APP_STORAGE_KEY);
    return stored && getAppById(stored) ? stored : DEFAULT_APP_ID;
  } catch {
    return DEFAULT_APP_ID;
  }
}

export function persistAppId(id: string) {
  try {
    localStorage.setItem(APP_STORAGE_KEY, id);
  } catch {
    /* storage unavailable; non-fatal */
  }
}
