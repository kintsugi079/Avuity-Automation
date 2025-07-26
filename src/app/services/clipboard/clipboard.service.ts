import { Clipboard } from '@angular/cdk/clipboard';
import { Injectable, OnDestroy } from '@angular/core';
import { ToastService } from '../toast/toast.service';

@Injectable()
export class ClipboardService implements OnDestroy {

  private content: string; // copied text

  private readonly copyHandlers: any[] = [];

  constructor(
    private toast: ToastService,
    private clipboard: Clipboard
  ) {
    // Do nothing
  }

  ngOnDestroy(): void {
    this.clearContent();
    this.clearTimeouts();
  }

  clearContent(): void {
    delete this.content;
  }

  getContent(): string {
    return this.content;
  }

  beginCopy(text: string): void {
    this.content = text;
    this.clearTimeouts();
    const operation = this.clipboard.beginCopy(text);
    let numberOfAttempts = 3;
    const attempt = () => {
      const result = operation.copy();
      if (!result && --numberOfAttempts) {
        const handler = setTimeout(attempt);
        this.copyHandlers.push(handler);
      } else {
        operation.destroy();
        this.showFeedback(result);
        this.clearTimeouts();
      }
    }
    attempt();
  }

  private showFeedback(copied: boolean): void {
    if (copied) {
      this.toast.showSnackbar({ message: 'Node copied to clipboard', panelClass: 'success' });
    } else {
      this.toast.showSnackbar({ message: 'Failed to copy', panelClass: 'error' });
    }
  }

  private clearTimeouts(): void {
    const handlers = this.copyHandlers;
    const length = handlers.length;
    for (let i = 0; i < length; i++) {
      const handler = handlers[i];
      clearTimeout(handler);
    }
  }

}