import type { EventDetails } from '../../../events';
import { LightningElement, api } from 'lwc';

export default class GlobalHeader extends LightningElement {
    @api colorMode = 'light';
    @api sldsVersion = 2;
    @api verticalNav = false;

    handleAgentforceClick() {
        this.dispatchEvent(new CustomEvent<EventDetails['panelselect']>('panelselect', {
            detail: { name: 'agentforce_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleTrailheadClick() {
        this.dispatchEvent(new CustomEvent<EventDetails['panelselect']>('panelselect', {
            detail: { name: 'trailhead_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleSettingsClick() {
        this.dispatchEvent(new CustomEvent<EventDetails['panelselect']>('panelselect', {
            detail: { name: 'settings_panel' },
            bubbles: true,
            composed: true
        }));
    }

    handleNotificationClick() {
        this.dispatchEvent(new CustomEvent<EventDetails['panelselect']>('panelselect', {
            detail: { name: 'notification_panel' },
            bubbles: true,
            composed: true
        }));
    }
}