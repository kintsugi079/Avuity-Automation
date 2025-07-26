// Common editor/page interface
export interface IPage {

    isDestroyed: boolean;

    dirty: boolean;

    canSave: boolean;

    canDeactivate: boolean;

    saveChanges(): void;

    discardChanges(): void;

}

// Common editor interface
export interface IEditor extends IPage {

    canUndo: boolean;

    canRedo: boolean;

    canClone: boolean;

    canRename: boolean;

    canDelete: boolean;

    canDeleteSelection: boolean;

    undo(): void;

    redo(): void;

    clone(): void;

    save(): void;

    discard(): void;

    delete(): void;

    rename(): void;

    deleteSelection(): void;

    onKeyDown(event: KeyboardEvent): void;

}
