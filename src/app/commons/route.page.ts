import { baseTitle } from '../utils/utils';
import { BaseMoment } from './base.moment';
import { IBll } from './bll';

export abstract class RoutePage extends BaseMoment {

    get pageTitle(): string {
        return baseTitle;
    }

    constructor(public bll?: IBll) {
        super();
    }

    protected onDestroy(): void {
        const dialog = this['dialog'];
        if (dialog?.closeAll) {
            dialog.closeAll();
        }
        super.onDestroy();
    }

    ionViewWillEnter(): void {
        this.setPageTitle(this.pageTitle);
    }

    // When all page title will be set this method will not be needed
    ionViewWillLeave(): void {
        this.setPageTitle(baseTitle);
    }

    protected setPageTitle(text: string): void {
        document.title = text;
    }

    clearHistory(): void {
        history.replaceState({}, '', window.location.href);
    }

}
