import { Directive, Injector, Input, OnInit } from '@angular/core';
import { BaseMoment } from '../../../../../commons/base.moment';
import { EditorService } from '../../../../../views/editor/services/editor.service';
import { Orientation } from '../../models/orientation';

@Directive()
export abstract class ViewComponent extends BaseMoment implements OnInit {

    @Input() config: any; // View

    get configId(): string {
        return this.config.id;
    }

    get type(): string {
        return this.config.type;
    }

    get grow(): boolean {
        return this.config.grow && !this.config.width;
    }

    get gap(): string {
        return this.config.gap;
    }

    get width(): string {
        return this.config.width;
    }

    get height(): string {
        return this.config.height;
    }

    get maxWidth(): string {
        return this.config.maxWidth;
    }

    get maxHeight(): string {
        return this.config.maxHeight;
    }

    get minWidth(): string {
        return this.config.minWidth;
    }

    get minHeight(): string {
        return this.config.minHeight;
    }

    get color(): string {
        return this.config.color;
    }

    get backgroundColor(): string {
        return this.config.backgroundColor;
    }

    get margin(): string {
        return this.config.margin;
    }

    get marginLeft(): string {
        return this.config.marginLeft || this.margin;
    }

    get marginRight(): string {
        return this.config.marginRight || this.margin;
    }

    get marginTop(): string {
        return this.config.marginTop || this.margin;
    }

    get marginBottom(): string {
        return this.config.marginBottom || this.margin;
    }

    get padding(): string {
        return this.config.padding;
    }

    get paddingLeft(): string {
        return this.config.paddingLeft || this.padding;
    }

    get paddingRight(): string {
        return this.config.paddingRight || this.padding;
    }

    get paddingTop(): string {
        return this.config.paddingTop || this.padding;
    }

    get paddingBottom(): string {
        return this.config.paddingBottom || this.padding;
    }

    get border(): string {
        return this.config.border;
    }

    get borderLeft(): string {
        return this.config.borderLeft || this.border;
    }

    get borderRight(): string {
        return this.config.borderRight || this.border;
    }

    get borderTop(): string {
        return this.config.borderTop || this.border;
    }

    get borderBottom(): string {
        return this.config.borderBottom || this.border;
    }

    get borderRadius(): string {
        return this.config.borderRadius;
    }

    get orientation(): Orientation {
        return this.config.orientation;
    }

    get horizontal(): boolean {
        return this.orientation === Orientation.Horizontal;
    }

    get vertical(): boolean {
        return this.orientation === Orientation.Vertical;
    }

    get hasBackground(): boolean {
        return !!this.config.background;
    }

    get overflow(): string {
        return this.config.overflow;
    }

    get hidden(): boolean {
        return this.config.hidden;
    }

    get display(): string {
        return this.hidden ? 'none' : 'flex';
    }

    get highlight(): boolean {
        return this.config.highlight;
    }

    private _editor: EditorService;
    get editor(): EditorService {
        if (!this._editor) {
            this._editor = this.injector.get(EditorService);
        }
        return this._editor;
    }

    constructor(protected injector: Injector) {
        super();
    }

    ngOnInit(): void {
        this.onInitialize();
    }

    // On initialize view component
    protected onInitialize(): void {
        // Do nothing
    }

    onClick(event: any): void {
        this.stopEvent(event);
        const slection = { data: this.config, scroll: false };
        this.editor.emitSelection(slection);
    }

    onDblClick(event: any): void {
        this.stopEvent(event);
        this.editor.emitTab({ tab: 'properties' });
    }
}
