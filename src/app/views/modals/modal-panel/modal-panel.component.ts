import { AfterViewInit, Component, ElementRef, EventEmitter, Injector, Input, Output, Renderer2, ViewChild } from '@angular/core';
import { fromEvent } from 'rxjs';
import { Base } from '../../../commons/base';

enum ResultCode {
  Confirmed = 1,
  Canceled = 2
}

interface Result {
  code: ResultCode;
  data?: any;
}

@Component({
  standalone: false,
  selector: 'app-modal-panel',
  templateUrl: './modal-panel.component.html',
  styleUrls: ['./modal-panel.component.scss']
})
export class ModalPanelComponent extends Base implements AfterViewInit {

  @ViewChild('panelContainer', { static: true }) panelContainer!: ElementRef;

  @Output('close') close$ = new EventEmitter<Result>();

  @Input() backdropDismiss: boolean;

  @Input() showBackdrop: boolean = true;

  private parentOverflow: string;

  get content(): any {
    const children = this.panelContainer.nativeElement.children;
    return children[children.length - 1].children[0];
  }

  private _el: ElementRef<HTMLElement>;

  get el(): ElementRef<HTMLElement> {
    if (!this._el) {
      this._el = this.injector.get(ElementRef);
    }
    return this._el;
  }

  get element(): HTMLElement {
    return this.el.nativeElement;
  }

  constructor(private injector: Injector) {
    super();
  }

  ngAfterViewInit(): void {
    // NG0100: ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked.
    // https://angular.io/errors/NG0100
    // One way to prevent this need to set UI component inside setTimeout callback method.
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      clearTimeout(to);
      this.onInitializeComponent();
    });
  }

  onInitializeComponent(): void {

    if (this.backdropDismiss) {
      this.addSubscription(fromEvent(document, 'click').subscribe((e) => {
        const inside = this.isClickedInside(e);
        if (inside) {
          if ((e.target as any).tagName === 'INPUT') {
            return;
          }
          const event = new Event('focus');
          // Dispatch the event.
          this.content.dispatchEvent(event);
          return;
        }
        this.close({ code: ResultCode.Canceled });
      }));
    }

    this.addSubscription(fromEvent(window, 'blur').subscribe(() => {
      if (document.activeElement?.tagName === 'IFRAME') {
        this.close({ code: ResultCode.Canceled });
      }
    }));

    this.disableScrolling();

    const renderer = this.injector.get(Renderer2);

    renderer.listen(this.content, 'close', (e: any) => {
      if (e.target.tagName === 'INPUT') {
        return;
      }
      this.close({ code: ResultCode.Confirmed, data: e.data });
    });

    renderer.listen(this.content, 'cancel', (e: any) => {
      if (e.target.tagName === 'INPUT') {
        return;
      }
      this.close({ code: ResultCode.Canceled });
    });
  }

  private close(result: Result): void {
    this.close$.emit(result);
  }

  protected onDestroy(): void {
    this.enableScrolling();
    super.onDestroy();
  }

  private disableScrolling(): void {
    this.parentOverflow = this.element.parentElement.style.overflow;
    this.setParentOverflow('hidden');
  }

  private enableScrolling(): void {
    this.setParentOverflow(this.parentOverflow);
  }

  private setParentOverflow(overflow: string): void {
    if (this.element.parentElement.style) {
      this.element.parentElement.style.overflow = overflow;
    }
  }

  private isClickedInside(e: Event): boolean {
    const modal = this.panelContainer?.nativeElement;
    const inside = modal && modal.contains(e.target);
    if (inside) {
      return true;
    }
    const classList: DOMTokenList = (e.target as any).classList;
    if (!classList) {
      return false;
    }
    const isDropDown = classList.contains('cdk-overlay-backdrop')
      || classList.contains('mat-option-text')
      || classList.contains('mat-menu-item');
    return isDropDown;
  }
}
