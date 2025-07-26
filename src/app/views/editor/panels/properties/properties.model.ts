import { FormControl, ValidatorFn } from '@angular/forms';
import { isValidStyle, Validators } from '../../../../utils/forms';

const cssStyles: { [key: string]: string } = {
    minWidth: 'min-width',
    minHeight: 'min-height',
    maxWidth: 'max-width',
    maxHeight: 'max-height',
    borderLeft: 'border-left',
    borderRight: 'border-right',
    borderTop: 'border-top',
    borderBottom: 'border-bottom',
    paddingLeft: 'padding-left',
    paddingRight: 'padding-right',
    paddingTop: 'padding-top',
    paddingBottom: 'padding-bottom',
    marginLeft: 'margin-left',
    marginRight: 'margin-right',
    marginTop: 'margin-top',
    marginBottom: 'margin-bottom',
    backgroundColor: 'background-color',
    canvasHeight: 'height',
};

// Field types for property-sheet
export enum FieldType {
    Button = 'button',
    Label = 'label',
    Checkbox = 'checkbox',
    Color = 'color',
    Integer = 'integer',
    Number = 'number',
    NumberArray = 'numberArray',
    SingleSelect = 'single-select',
    MultiSelect = 'multi-select',
    SearchSelect = 'search-select',
    MultiSelectGroup = 'multi-select-group',
    QuickSelect = 'quick-select',
    RadioSelect = 'radio-select',
    String = 'string',
    Style = 'style',
    Switch = 'switch',
    TextArea = 'text-area',
    Group = 'group',
    Fieldset = 'field-set',
}

export enum PropertyType {
    Field = 'field',
    Row = 'row',
    Group = 'group',
    Fieldset = 'fieldset'
}

export class Validations {

    required: boolean;

    minLength: number;

    maxLength: number;

    pattern: string;

    duplciate: ValidatorFn;

    explicit: ValidatorFn;

    forbidden: ValidatorFn;

    url: ValidatorFn;

    json: ValidatorFn;

    style: ValidatorFn;

    addDuplicateValidator(fn: (value: any) => boolean): void {
        this.duplciate = Validators.duplicate((value: any) => fn(value));
    }

    addExplicitValidator(fn: (value: any) => boolean): void {
        this.explicit = Validators.explicit((value: any) => fn(value));
    }

    addForbiddenValidator(fn: (value: any) => boolean): void {
        this.forbidden = Validators.forbidden((value: any) => fn(value));
    }

    addUrlValidator(fn: (value: any) => boolean): void {
        this.url = Validators.invalidUrl((value: any) => fn(value));
    }

    addJsonValidator(fn: (value: any) => boolean): void {
        this.json = Validators.invalidJson((value: any) => fn(value));
    }

    addStyleValidator(styleName: string, fn: (key: string, value: string) => boolean): void {
        this.style = Validators.invalidStyle(styleName, (key, value) => fn(key, value));
    }

    constructor(required?: boolean, minLength?: number, maxLength?: number) {
        this.required = required;
        this.minLength = minLength;
        this.maxLength = maxLength;
    }

}

export class Property {

    /**
     * Convey minimum label as description or description of a property 
     * field with label, placeholder, hint, help texts.
     */
    desc: string | PropertyDesc;

    key: string;

    type: string | FieldType;

    value?: any;

    required?: boolean;

    readonly?: boolean;

    disabled?: boolean;

    group?: PropertyGroup;

    control?: FormControl;

    minLength?: number;

    maxLength?: number;

    visibilityFn?: () => boolean;

    disabilityFn?: () => boolean;

    get invalid(): boolean {
        return this.group ? this.group.invalid : this.control?.invalid;
    }

    get isGroup(): boolean {
        return this.type === PropertyType.Group;
    }

    get isRow(): boolean {
        return this.type === PropertyType.Row;
    }

    get label(): string {
        return this.desc instanceof PropertyDesc ? this.desc.label : this.desc;
    }

    get placeholder(): string {
        return this.desc instanceof PropertyDesc ? this.desc.placeholder : this.desc;
    }

    get help(): string | undefined {
        return this.desc instanceof PropertyDesc ? this.desc.help : undefined;
    }

    constructor(desc: string | PropertyDesc, key: string, type: string, value?: any, required?: boolean, readonly?: boolean, disabled?: boolean) {
        this.desc = desc;
        this.key = key;
        this.type = type;
        this.value = value;
        this.required = required;
        this.readonly = readonly;
        this.disabled = disabled;
        this.addFormControl();
    }

    private addFormControl(): void {
        if (this.isGroup || this.isRow) {
            return;
        }
        this.control = new FormControl({ value: this.value, disabled: this.disabled });
        const validations = new Validations(this.required);
        this.addValidators(validations);
    }

    addValidators(validations: Validations): void {

        if (this.type == FieldType.Style) {
            const styleName = cssStyles[this.key] || this.key;
            validations.addStyleValidator(styleName, (key, value) => isValidStyle(key, value));
        }

        const validators = new Array<any>();
        const asyncValidators = new Array<any>();

        if (validations) {
            if (validations.required) {
                this.required = true;
                validators.push(Validators.required);
            }

            if (validations.minLength > 0) {
                this.minLength = validations.minLength;
                validators.push(Validators.minLength(validations.minLength));
            }

            if (validations.maxLength > 0 && validations.maxLength <= Number.MAX_VALUE) {
                this.maxLength = validations.maxLength;
                validators.push(Validators.maxLength(validations.maxLength));
            }

            if (validations.pattern) {
                validators.push(Validators.pattern(validations.pattern));
            }

            if (validations.duplciate) {
                validators.push(validations.duplciate);
            }

            if (validations.explicit) {
                validators.push(validations.explicit);
            }

            if (validations.forbidden) {
                validators.push(validations.forbidden);
            }

            if (validations.url) {
                validators.push(validations.url);
            }

            if (validations.json) {
                validators.push(validations.json);
            }

            if (validations.style) {
                validators.push(validations.style);
            }

            if (validators.length) {
                this.control.addValidators(validators);
            }

            if (asyncValidators.length) {
                this.control.addAsyncValidators(asyncValidators);
            }
        }
    }

}

export class PropertyDesc {

    label: string;

    placeholder?: string; // inline, embedded, single line

    help?: string; // tooltip text

    prefix?: string; // icon as prefix

    suffix?: string; // icon as suffix

    suffixTooltip?: string; // tooltip of suffix

    showSummary?: boolean; // show suammry, defualt false

    constructor(label: string, placeholder?: string, help?: string,) {
        this.label = label;
        this.placeholder = placeholder;
        this.help = help;
    }

}

export class GroupDesc {

    title: string;

    icon?: string;

    constructor(title: string, icon?: string) {
        this.title = title;
        this.icon = icon;
    }

}

export class FieldsetDesc {

    legend: string;

    constructor(legend: string) {
        this.legend = legend;
    }

}

export class PropertyGroup {

    config: any; // selection

    name: string;

    readonly type = FieldType.Group;

    fields: Property[] | Fieldset[];

    /**
     * Convey minimum label as description or description of a property 
     * field with label, placeholder, hint, help texts.
     */
    desc?: string | GroupDesc;

    expand?: boolean; // defines initial expansion state

    disabled?: boolean;

    get invalid(): boolean {
        return this.fields?.some(x => x.invalid);
    }

    get title(): string {
        return this.desc instanceof GroupDesc ? this.desc.title : this.desc;
    }

    get icon(): string | undefined {
        return this.desc instanceof GroupDesc ? this.desc.icon : undefined;
    }

    constructor(config: any, name: string, desc?: string | GroupDesc, expand?: boolean) {
        this.config = config;
        this.name = name;
        this.desc = desc;
        this.expand = expand;
    }

}

export class Fieldset {

    config: any;

    readonly type = FieldType.Fieldset;

    fields: Property[];

    /**
     * Convey minimum legend name as description or description of a property 
     * field with legend name, placeholder, hint, help texts.
     */
    desc?: string | FieldsetDesc;

    disabled?: boolean;

    get invalid(): boolean {
        return this.fields?.some(x => x.invalid);
    }

    get legend(): string {
        return this.desc instanceof FieldsetDesc ? this.desc.legend : this.desc;
    }

    constructor(config: any, desc?: string | FieldsetDesc) {
        this.config = config;
        this.desc = desc;
    }

}
