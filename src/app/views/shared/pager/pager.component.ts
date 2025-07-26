import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';

@Component({
  standalone:true,
  selector: 'pager',
  templateUrl: './pager.component.html',
  styleUrls: ['./pager.component.scss'],
  imports: [
    MatPaginatorModule
],
})
export class PagerComponent {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  @Output('page') page$ = new EventEmitter<any>();

  @Input() length: number = 10; // default 10

  @Input() pageSize: number = 10; // default 10

  @Input() pageIndex: number = 0; // 0-based, default 0

  @Input() disabled: boolean;

  @Input() pageSizeOptions: number[] = [10, 25, 50, 100];

  handlePageEvent(e: PageEvent): void {
    this.page$.emit(e);
  }

}
