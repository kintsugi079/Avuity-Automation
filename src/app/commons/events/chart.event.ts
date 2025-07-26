import { EChartsType } from 'echarts';

export class ChartEvent {

    chart: EChartsType;

    name: string;

    handler: (params: any) => void;

    constructor(name: string, handler: (params: any) => void) {
        this.name = name;
        this.handler = handler;
    }

}
