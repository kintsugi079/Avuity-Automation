import { Directive, Injector } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { IStepOption, TourService } from 'ngx-ui-tour-md-menu';
import { Base } from '../../../commons/base';

export enum PageState { }

export interface ITour {
  start(): void;
}

@Directive()
export abstract class TourComponent extends Base implements ITour {

  private readonly tour: TourService;

  private state: PageState;

  private initialized: boolean;

  get steps(): IStepOption[] {
    return this.tour.steps || [];
  }

  constructor(protected injector: Injector) {
    super();
    this.tour = injector.get(TourService);
  }

  private initialize(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;
    const steps = this.getSteps(this.state);
    this.tour.initialize(steps, {
      enableBackdrop: true,
      closeOnOutsideClick: true
    });
    const router: Router = this.injector.get(Router);
    this.addSubscription(router.events
      .subscribe((event: any) => {
        if (event instanceof NavigationStart) {
          this.end();
        }
      }));
  }

  protected abstract getSteps(state?: PageState): IStepOption[];

  setState(state: PageState): void {
    this.state = state;
  }

  getStep(step: IStepOption): string {
    const { steps } = this;
    const index = steps.indexOf(step) + 1;
    const total = steps.length;
    return `${index} / ${total}`;
  }

  start(): void {
    this.initialize();
    this.tour.start();
  }

  end(): void {
    this.tour.end();
  }

  hasPrev(step: IStepOption): boolean {
    return this.tour.hasPrev(step);
  }

  hasNext(step: IStepOption): boolean {
    return this.tour.hasNext(step);
  }

  next(): void {
    this.tour.next();
  }

  prev(): void {
    this.tour.prev();
  }

  showHotkeys(): void {
    // noop
  }

}
