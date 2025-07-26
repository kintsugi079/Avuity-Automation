export class SelectOption {

    data!: any;

    checked?: boolean;

    selected?: boolean;

    get icon(): string {
        return this.data.icon;
    }

    constructor(data: any) {
        this.data = data;
    }

    getValue(key: string): any {
        return key ? this.data[key] : this.data;
    }
}

export interface Option {
    value: string; // e.g. id property
    name: string; // e.g. name property
    type?: string;
    disabled?: boolean;
}

export interface OptionGroup {
    name: string; // group name
    options: Option[];
    type?: string;
    disabled?: boolean;
}
