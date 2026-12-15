import type { Contact } from 'data/contacts';

export type ColorMode = 'light' | 'dark' | 'system';
export type SldsVersion = 1 | 2;
export type SortDirection = 'asc' | 'desc';
export type ValueChangeEvent<T> = CustomEvent<{ value: T }>;

export interface EventDetails {
    navigate: { page: string };
    appswitch: { app: string };
    panelselect: { name: string };
    colormodechange: { value: ColorMode };
    sldsversionchange: { value: SldsVersion };
    verticalnavchange: { value: boolean };
    search: { value: string };
    sort: { fieldName: keyof Contact; sortDirection: SortDirection };
    rowaction: { action: { name: 'view' | 'edit' | 'delete' }; row: Contact };
    'starter-kit-slds-version-change': SldsVersion;
}

export type AppEvent<K extends keyof EventDetails> = CustomEvent<EventDetails[K]>;
