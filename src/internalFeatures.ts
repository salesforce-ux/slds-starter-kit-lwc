import type { InternalFeature } from './contracts';

const features = Object.values(import.meta.glob<InternalFeature>('./internal/*/feature.ts', { eager: true }));

export const internalRoutes = features.flatMap((f) => f.routes ?? []);
export const internalComponents: NonNullable<InternalFeature['components']> = Object.assign({}, ...features.map((f) => f.components ?? {}));
export const internalApps = features.flatMap((f) => f.apps ?? []);
export const internalPages = features.map((f) => f.pages ?? {});
