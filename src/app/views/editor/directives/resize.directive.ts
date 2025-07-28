import { Directive, ElementRef, EventEmitter, Input, Output, OnInit, OnDestroy } from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';

export enum ResizeDirection {
  LEFT = 'left',
  RIGHT = 'right',
  TOP = 'top',
  BOTTOM = 'bottom'
}

@Directive({
  selector: '[resize]',
  standalone: false
})
export class ResizeDirective implements OnInit, OnDestroy {
  @Input() targetElement?: HTMLElement;
  @Input() direction: ResizeDirection = ResizeDirection.RIGHT;
  @Input() minWidth: number = 100;
  @Input() maxWidth: number = 1000;
  @Input() minHeight: number = 100;
  @Input() maxHeight: number = 1000;

  @Output() resize = new EventEmitter<any>();

  private isResizing = false;
  private startX = 0;
  private startY = 0;
  private startWidth = 0;
  private startHeight = 0;
  private subscriptions: Subscription[] = [];

  constructor(private elementRef: ElementRef) {}

  ngOnInit(): void {
    this.setupResizeListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupResizeListeners(): void {
    const element = this.elementRef.nativeElement;

    const mouseDown$ = fromEvent(element, 'mousedown');
    const mouseMove$ = fromEvent(document, 'mousemove');
    const mouseUp$ = fromEvent(document, 'mouseup');

    this.subscriptions.push(
      mouseDown$.subscribe((event: MouseEvent) => {
        this.startResize(event);
      })
    );

    this.subscriptions.push(
      mouseMove$.subscribe((event: MouseEvent) => {
        if (this.isResizing) {
          this.handleResize(event);
        }
      })
    );

    this.subscriptions.push(
      mouseUp$.subscribe(() => {
        this.stopResize();
      })
    );
  }

  private startResize(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
    this.startX = event.clientX;
    this.startY = event.clientY;

    const target = this.targetElement || this.elementRef.nativeElement.parentElement;
    if (target) {
      const rect = target.getBoundingClientRect();
      this.startWidth = rect.width;
      this.startHeight = rect.height;
    }

    document.body.style.cursor = this.getCursorStyle();
    document.body.style.userSelect = 'none';
  }

  private handleResize(event: MouseEvent): void {
    if (!this.isResizing) return;

    const deltaX = event.clientX - this.startX;
    const deltaY = event.clientY - this.startY;

    let newWidth = this.startWidth;
    let newHeight = this.startHeight;

    switch (this.direction) {
      case ResizeDirection.RIGHT:
        newWidth = Math.max(this.minWidth, Math.min(this.maxWidth, this.startWidth + deltaX));
        break;
      case ResizeDirection.LEFT:
        newWidth = Math.max(this.minWidth, Math.min(this.maxWidth, this.startWidth - deltaX));
        break;
      case ResizeDirection.BOTTOM:
        newHeight = Math.max(this.minHeight, Math.min(this.maxHeight, this.startHeight + deltaY));
        break;
      case ResizeDirection.TOP:
        newHeight = Math.max(this.minHeight, Math.min(this.maxHeight, this.startHeight - deltaY));
        break;
    }

    const target = this.targetElement || this.elementRef.nativeElement.parentElement;
    if (target) {
      target.style.width = `${newWidth}px`;
      target.style.height = `${newHeight}px`;
    }

    // Emit resize event with the expected format
    this.resize.emit({
      currentWidthValue: newWidth,
      currentHeightValue: newHeight,
      width: newWidth,
      height: newHeight
    });
  }

  private stopResize(): void {
    this.isResizing = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }

  private getCursorStyle(): string {
    switch (this.direction) {
      case ResizeDirection.LEFT:
      case ResizeDirection.RIGHT:
        return 'ew-resize';
      case ResizeDirection.TOP:
      case ResizeDirection.BOTTOM:
        return 'ns-resize';
      default:
        return 'ew-resize';
    }
  }
} 