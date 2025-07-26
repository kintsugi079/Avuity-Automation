import {
	ConnectionPositionPair,
	Overlay,
	OverlayConfig,
	OverlayRef,
	PositionStrategy
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Injectable, ViewContainerRef } from '@angular/core';
import { filter, fromEvent, Observable, Subject, Subscription, take } from 'rxjs';
import { Point } from '../../../../../../commons/position';

@Injectable()
export class OverlayService {

	private overlayRef: OverlayRef;

	private subscription: Subscription;

	private afterClosed = new Subject<any>();
	private onClosed = this.afterClosed.asObservable();

	get isOpen(): boolean {
		return !!this.overlayRef;
	}

	constructor(private overlay: Overlay, private viewContainerRef: ViewContainerRef) {
		// noop
	}

	open(origin: Point, component: any, data: any): Observable<any> {
		this.close();

		const config = this.getOverlayConfig({ origin });
		this.overlayRef = this.overlay.create(config);

		const portal = new ComponentPortal(component, this.viewContainerRef);
		const ref = this.overlayRef.attach(portal);
		for (let key in data) {
			ref.instance[key] = data[key];
		}

		this.subscription = fromEvent<MouseEvent>(document, 'click')
			.pipe(
				filter((event: MouseEvent) => {
					const clickTarget = event.target as HTMLElement;
					const classList: DOMTokenList = clickTarget.classList;
					return !!classList.length
						&& classList.contains('cdk-overlay-backdrop')
						&& !classList.contains('cdk-overlay-transparent-backdrop');
				}),
				take(1)
			)
			.subscribe(() => {
				this.close();
			});
		return this.onClosed.pipe(take(1));
	}

	close = (data?: any) => {
		if (this.subscription) {
			this.subscription.unsubscribe();
		}
		if (this.overlayRef) {
			this.overlayRef.dispose();
			this.overlayRef = null;
			this.afterClosed.next(data);
		}
	}

	private getOverlayPosition(origin: any): PositionStrategy {
		const positionStrategy = this.overlay
			.position()
			.flexibleConnectedTo(origin)
			.withPositions(this.getPositions())
			.withPush(true);
		return positionStrategy;
	}

	private getOverlayConfig({ origin }): OverlayConfig {
		return new OverlayConfig({
			hasBackdrop: true,
			panelClass: 'resize-dialog',
			backdropClass: 'popover-backdrop',
			positionStrategy: this.getOverlayPosition(origin),
			scrollStrategy: this.overlay.scrollStrategies.close()
		});
	}

	private getPositions(): ConnectionPositionPair[] {
		return [
			{
				originX: 'center',
				originY: 'bottom',
				overlayX: 'center',
				overlayY: 'top'
			},
			{
				originX: 'start',
				originY: 'bottom',
				overlayX: 'start',
				overlayY: 'top'
			},
			{
				originX: 'end',
				originY: 'bottom',
				overlayX: 'end',
				overlayY: 'top'
			}
		];
	}

}
