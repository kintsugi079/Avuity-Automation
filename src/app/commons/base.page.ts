import { IBll } from './bll';
import { RoutePage } from './route.page';
import { Time, timeValues } from './time-picker';

export abstract class BasePage extends RoutePage {

    timeValues: Time[]; // time picker

    updatedEndTime: Time[] = []; // time picker

    constructor(public bll?: IBll) {
        super();
        this.initTimeValues();
        this.updateEndTime();
    }

    // time picker
    initTimeValues(): void {
        this.timeValues = [...timeValues];
    }

    // time picker
    changeTimeValues(): void {
        if (!this.bll) {
            return;
        }
        this.bll.timeChange();
        this.updateEndTime();
    }

    // time picker
    private updateEndTime(): void {
        if (!this.bll) {
            return;
        }
        this.updatedEndTime = [];
        const startTime = this.moment(this.bll.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
        this.timeValues.forEach(x => {
            const time = this.moment(x.timeValue, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
            if (this.moment(time).isAfter(startTime)) {
                this.updatedEndTime.push({ timeValue: this.moment(time).format('hh:mm A') });
            }
        });
    }

}
