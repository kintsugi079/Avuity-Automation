export interface ISanitizer {
    sanitize(input: any): any;
}

// Basic sanitizer
export class Sanitizer implements ISanitizer {

    // Except dot(.) and dash(-)
    protected readonly regex: RegExp = /[!"#$%&'*+,/:;<=>?@()[\]^_`{|}~\s\\]/g;

    lowsercase: boolean;

    constructor(lowsercase: boolean = true) {
        this.lowsercase = lowsercase;
    }

    sanitize(text: string): string {
        if (!text) {
            return text;
        }
        if (text.startsWith('.') || text.startsWith('-')) {
            text = text.substring(1);
        }
        if (this.lowsercase) {
            text = text.toLowerCase();
        }
        text = this.replaceUnwantedCharacters(text);
        return text;
    }

    private replaceUnwantedCharacters(text: string): string {
        text = text.replace(this.regex, '-');
        if (text.includes('--')) {
            // replaces any one or more instances of - with only one -
            text = text.replace(/-+/g, '-');
        }
        return text;
    }
}

export class ImageNameSanitizer extends Sanitizer {

    // Except dot(.), at(@) and dash(-)
    protected readonly regex: RegExp = /[!"#$%&'*+,/:;<=>?()[\]^_`{|}~\s\\]/g;

    constructor(lowsercase?: boolean) {
        super(lowsercase);
    }
}
