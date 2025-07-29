import {
  Directive,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output,
  Renderer2
} from '@angular/core';

export interface ResizeElementOptions {
  directions?: ('left' | 'right')[];
  targetElement?: string;
}

@Directive({
  selector: '[resizeElement]'
})
export class ResizeElementDirective implements OnInit, OnDestroy {
  @Input('resizeElement') options: ResizeElementOptions = { directions: ['right'] };

  @Output() resizeStart = new EventEmitter<void>();
  @Output() resize = new EventEmitter<{ width: number }>();
  @Output() resizeEnd = new EventEmitter<{ width: number }>();

  private listeners: (() => void)[] = [];
  private targetEl!: HTMLElement;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2,
    private zone: NgZone
  ) {}

  ngOnInit() {
    const directions = this.options.directions || ['right'];
    console.dir(directions)
    this.targetEl = this.resolveTargetElement();

    if (!this.targetEl) {
      console.warn('[resizeElement] Target not found. Using host element.');
      this.targetEl = this.el.nativeElement;
    }

    this.renderer.setStyle(this.targetEl, 'position', 'relative');

    directions.forEach(direction => {
      const handle = this.renderer.createElement('div');
      this.renderer.addClass(handle, 'resize-handle');
      this.renderer.addClass(handle, `resize-${direction}`);
      this.renderer.appendChild(this.el.nativeElement, handle);

      this.zone.runOutsideAngular(() => {
        const mouseDownListener = this.renderer.listen(handle, 'mousedown', (e: MouseEvent) =>
          this.initResize(e, direction)
        );
        this.listeners.push(mouseDownListener);
      });
      console.log('eeee')
    });
  }

  private resolveTargetElement(): HTMLElement {
    const selector = this.options.targetElement;
    if (!selector) return this.el.nativeElement;

    try {
      const root = this.el.nativeElement.ownerDocument || document;
      const element = root.querySelector(selector);
      return element as HTMLElement;
    } catch {
      return this.el.nativeElement;
    }
  }

  private initResize(event: MouseEvent, direction: string) {
    event.preventDefault();
    const startWidth = this.targetEl.offsetWidth;
    const startX = event.clientX;
    const startLeft = this.targetEl.getBoundingClientRect().left;

    this.zone.run(() => this.resizeStart.emit());

    const doResize = (e: MouseEvent) => {
      let newWidth = startWidth;

      if (direction === 'right') {
        newWidth = startWidth + e.clientX - startX;
      } else if (direction === 'left') {
        const dx = e.clientX - startX;
        newWidth = startWidth - dx;
        const newLeft = startLeft + dx;
        if (newWidth > 0) {
          //this.renderer.setStyle(this.targetEl, 'left', `${newLeft}px`);
        }
      }

      if (newWidth > 0) {
        this.renderer.setStyle(this.targetEl, 'width', `${newWidth}px`);
        this.zone.run(() => this.resize.emit({ width: newWidth }));
      }
    };

    const stopResize = () => {
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
      this.zone.run(() =>
        this.resizeEnd.emit({ width: this.targetEl.offsetWidth })
      );
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  }

  ngOnDestroy() {
    this.listeners.forEach(unlisten => unlisten());
  }
}
