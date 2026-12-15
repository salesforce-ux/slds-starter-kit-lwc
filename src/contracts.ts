import type { LightningElement } from 'lwc';

export interface RouteConfig {
    path: string;
    component: string;
    title: string | ((params: Record<string, string>) => string);
    app?: string;
    navPage?: string;
    navLabel?: string;
    navPath?: string;
    navHighlight?: string;
}

export interface ResolvedRoute extends Omit<RouteConfig, 'path' | 'app' | 'component'> {
    path?: string;
    component: string | null;
    app: string | null;
    params: Record<string, string>;
    notFound?: boolean;
}

export interface AppConfig {
    id: string;
    label: string;
    variant: 'standard' | 'console' | 'builder';
    icon: string;
    pathPrefix: string;
    defaultPath: string;
    pages: string[];
}

export interface InternalFeature {
    routes?: RouteConfig[];
    components?: Record<string, typeof LightningElement>;
    apps?: AppConfig[];
    pages?: Record<string, string[] | { after: string; items: string[] }>;
}
