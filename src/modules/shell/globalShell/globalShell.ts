import type { AppEvent, EventDetails } from '../../../events';
import { LightningElement, api } from 'lwc';

export default class GlobalShell extends LightningElement {
    @api currentPage = 'home';
    @api navItems = [];
    @api currentAppVariant = 'standard';
    @api appItems = [];
    @api pagesInCurrentApp = [];
    @api hideWaffle = false;
    @api colorMode = 'light';
    @api sldsVersion = 2;
    @api verticalNav = false;

    handleNavigate(event: AppEvent<'navigate'>) {
        // Prevent the original child event from continuing to bubble, then relay once.
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent<EventDetails['navigate']>('navigate', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handleAppSwitch(event: AppEvent<'appswitch'>) {
        event.stopPropagation();
        this.dispatchEvent(
            new CustomEvent<EventDetails['appswitch']>('appswitch', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }

    handlePanelSelect(event: AppEvent<'panelselect'>) {
        this.dispatchEvent(
            new CustomEvent<EventDetails['panelselect']>('panelselect', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        );
    }
}
