export interface IFile {

    name: string;

    type: string;

    file: File;

    data?: string | null;

    clear(): void;

}

export class FileWrapper implements IFile {

    name: string;

    file: File;

    data?: string | null;

    get type(): string {
        return this.file?.type;
    }

    constructor(file: File) {
        this.file = file;
        this.name = file.name;
    }

    clear(): void {
        delete this.name;
        delete this.file;
        delete this.data;
    }
}

interface NameLength {
    min?: number;
    max?: number;
}

export interface FileSize {
    min?: number; // in KB
    max?: number; // in KB
}

export interface Dimension {
    width: number | string; // in px
    height: number | string; // in px
}

export interface ImageDimension {
    min?: Dimension;
    max?: Dimension;
}

export interface FileValidation {
    name?: NameLength;
    size?: FileSize;
}

export interface ImageFileValidation extends FileValidation {
    dimension?: ImageDimension;
}