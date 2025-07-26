import { Subscription } from 'rxjs';

/**
 * Unsubscribes the provided subscriptions.
 * @param subscriptions The subscriptions should be unsubscribe.
 */
export function unsubscribe(...subscriptions: Subscription[]): void {
    if (!subscriptions) {
        return;
    }
    const length = subscriptions?.length;
    for (let i = 0; i < length; i++) {
        const subscription = subscriptions[i];
        if (subscription instanceof Subscription) {
            subscription.unsubscribe();
        }
    }
}
