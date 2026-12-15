declare module 'lightning/modal' {
    import { LightningElement } from 'lwc';
    export default class LightningModal extends LightningElement {
        static open(options: Record<string, unknown>): Promise<any>;
        close(result?: unknown): void;
    }
}

declare module 'lightning/toast' {
    const Toast: { show(options: Record<string, unknown>, source?: unknown): void };
    export default Toast;
}

declare module 'lightning/iconSvgTemplates*';
