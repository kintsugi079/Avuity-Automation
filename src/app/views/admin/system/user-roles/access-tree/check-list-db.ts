import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Subject, finalize, take } from 'rxjs';
import { BaseService } from '../../../../../commons/base.service';
import { isNumeric } from '../../../../../utils/utils';
import { AccessNode } from '../user-roles.model';

/**
 * Checklist database, it can build a tree structured Json object.
 * Each node in Json object represents a access list item or a category.
 * If a node is a category, it has children items and new items can be added under the category.
 */
@Injectable()
export class CheckListDatabase extends BaseService {

    private accessPermissionOrder = {
        'Manage User Bookings': 79,
        'Manage User Bookings - Bypass Restrictions': 79
        // Add more access permissions here
    };
    
    dataChange = new BehaviorSubject<AccessNode[]>([]);

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    get data(): AccessNode[] {
        return this.dataChange.value;
    }

    constructor(injector: Injector) {
        super(injector);
        this.loadAccessList();
    }

    private loadAccessList(): void {
        this.loadingSubject.next(true);
        const url: string = 'user-role/user-role-access-list';
        this.addSubscription(this.api
            .get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const items: any[] = res?.items || [];
                    this.initialize(items);
                },
                error: this.errorFn
            }), 'accessListSub');
    }

    private initialize(items: any[]): void {
        // Build the tree nodes from Json object. The result is a list of `AccessItemNode` with nested
        // item node as children.
        const data = this.buildTree(items, 0);

        
        data.forEach(node => {
            if (node.children) {
                node.children.sort((a, b) => {
                    const orderA = this.accessPermissionOrder[a.item] || a.id;
                    const orderB = this.accessPermissionOrder[b.item] || b.id;
                    return orderA - orderB;
                });
            }
        });
        // Notify the change.
        this.dataChange.next(data);
    }

    /**
     * Build the structure tree. The `value` is the Json object, or a sub-tree of a Json object.
     * The return value is the list of `AccessItemNode`.
     */
    private buildTree(obj: { [key: string]: any }, level: number): AccessNode[] {
        return Object.keys(obj).reduce<AccessNode[]>((accumulator, key) => {
            const value = obj[key];
            const node = new AccessNode();
            node.item = key;

            if (value != null) {
                if (isNumeric(key)) {
                    node.id = key;
                    node.item = value.description;
                } else if (typeof value === 'object') {
                    node.children = this.buildTree(value, level + 1);
                } else {
                    node.item = value;
                }
            }

            return accumulator.concat(node);
        }, []);
    }

    /** Add an item to list */
    insertItem(parent: AccessNode, name: string): void {
        if (parent.children) {
            parent.children.push({ item: name } as AccessNode);
            this.dataChange.next(this.data);
        }
    }

    updateItem(node: AccessNode, name: string): void {
        node.item = name;
        this.dataChange.next(this.data);
    }

}