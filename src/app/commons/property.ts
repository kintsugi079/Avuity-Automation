export enum DataType {
    Boolean = 'boolean',
    Number = 'number',
    String = 'string',
    Array = 'array',
    Image = 'image',
    Color = 'color'
}

export class Property {

    key: string;

    label: string;

    value?: any;

    type: DataType;

    order: number; // 1-based

    constructor(key: string, label: string, value?: any, type: DataType = DataType.String, order?: number) {
        this.key = key;
        this.label = label;
        this.value = value;
        this.type = type;
        this.order = order;
    }
}

export class PropertyRow {
    data: Property[] = [];
}
