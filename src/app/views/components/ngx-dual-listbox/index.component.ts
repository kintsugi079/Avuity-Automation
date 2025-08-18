import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ContentChild,
  TemplateRef
} from '@angular/core';

import { ListSelection, ListSelectionImpl } from './list-selection';
import { difference } from './set';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: false,
  selector: 'ngx-dual-listbox',
  styles: [
    `
    *{
        box-sizing: border-box;
    }
    .container-dualListBox{
        width:100%;
        -webkit-box-align: top;
        -moz-box-align: top;
        -ms-flex-align: top;
        -webkit-align-items: top;
        align-items: top;
     }
     .container-dualListBox > div{
        height: 100%;
        max-height: 100%;
     }
     .container-items{
        width: 100%;
        border: 1px solid #ccc8c8;
        height: 50vh !important;
        overflow:auto;
     }
     .container-items>div{
        width: 100%;
        border-bottom: 1px solid #CCC;
        padding: 10px;
     }   
     .container-items>div:hover{
       background: #EEEEEE;
     }
     .container-buttons{
        align-items: center;
        width:20%;
        text-align:center;
     }
     .container-buttons>div{
      display: inline-block;
     }
     .btn-arrow{
           border: 1px solid #afa7a7;
           background: #9c9797;
           color: white;
           padding: 3px;
           margin: 5px;
           width:90px;
           text-align: center;
           cursor: pointer;
     }
     .list-title{
      font-size: 13px;
      font-weight: 600;
     }
    .choosed{
           width: 100%;
           background: #91949c;
           color: white;
     }`
  ],
  template: `
  <table class="container-dualListBox">
    <tr>
    <td style="width:40%">
      <div class="list-title">
        {{allTitle}}
        <a class="text-[#0165C3] cursor-pointer" style="float:right;" *ngIf="availableItems.totalItems.length>0" (click)="toggleAvailable()">{{availableItems.isAllSelected()?'Unselect All':'Select All'}}</a>
      </div>
      <div class="container-items" [style.minHeight]="minHeight">
        <div *ngFor="let item of availableItems.totalItems" [ngClass]="{ choosed: availableItems.isSelected(item) }" (click)="availableItems.select(item)">
          <div *ngIf="templateItem;else noTemplateItem">
            <ng-container [ngTemplateOutlet]="templateItem" [ngTemplateOutletContext]="{ data: item }">
            </ng-container>
          </div>
          <ng-template #noTemplateItem>
            {{item.name}}
          </ng-template>
        </div>
      </div>
    </td>
    <td class="container-buttons">
      <div>
        <div class="" (click)="select()">
          <div *ngIf="templateArrowRight;else arrowRigth">
              <ng-container [ngTemplateOutlet]="templateArrowRight">
              </ng-container>
          </div>
          <ng-template #arrowRigth>
            <div class="btn-arrow">&rarr;</div>
          </ng-template>
        </div>
        <div class="" (click)="return()">
            <div *ngIf="templateArrowLeft;else arrowLeft">
              <ng-container [ngTemplateOutlet]="templateArrowLeft">
              </ng-container>
            </div>
            <ng-template #arrowLeft>
              <div class="btn-arrow">&larr;</div>
            </ng-template>
        </div>
      </div>
    </td>
    <td style="width:40%">
      <div class="list-title">{{selectedTitle}}
      <a class="text-[#0165C3] cursor-pointer" style="float:right;" *ngIf="selectedItems.totalItems.length>0" (click)="toggleSelected()">{{selectedItems.isAllSelected()?'Unselect All':'Select All'}}</a>
      </div>
      <div class="container-items" [style.minHeight]="minHeight">
        <div *ngFor="let item of selectedItems.totalItems" [ngClass]="{ choosed: selectedItems.isSelected(item) }"  (click)="selectedItems.select(item)">
          <div *ngIf="templateItem;else noTemplateItem">
            <ng-container [ngTemplateOutlet]="templateItem" [ngTemplateOutletContext]="{ data: item }">
            </ng-container>
          </div>
          <ng-template #noTemplateItem>
            {{item.name}}
          </ng-template>
        </div>
      </div>
    </td>
    </tr>  
</table>`
})
export class NgxDualListboxComponent implements OnInit {
  @Input() key = 'id';
  @Input() items: any[];
  @Input('selectedItems') _selectedItems: any[];
  @Output() selectedItemsChange = new EventEmitter<any[]>();

  // TODO: add custom properties like, display name, enable filter, enable sort
  @Input() minHeight = '200px';

  @Input() allTitle = "";

  @Input() selectedTitle = "";

  @ContentChild('templateItem') templateItem: TemplateRef<any>;
  @ContentChild('templateArrowLeft') templateArrowLeft: TemplateRef<any>;
  @ContentChild('templateArrowRight') templateArrowRight: TemplateRef<any>;

  availableItems: ListSelection;
  selectedItems: ListSelection;

  ngOnInit(): void {
    this.availableItems = new ListSelectionImpl(
      difference(this.items, this._selectedItems, this.key)
    );
    this.selectedItems = new ListSelectionImpl(this._selectedItems);
  }

  select() {
    const { from, to } = transfer(this.availableItems, this.selectedItems);
    this.availableItems = from;
    this.selectedItems = to;
    this.selectedItemsChange.emit(this.selectedItems.totalItems);
  }

  toggleAvailable() {
    if(this.availableItems.isAllSelected()){
      this.availableItems.unSelectAll();
    }else{
      this.availableItems.selectAll();
    }
   
  }

  toggleSelected() {
    if(this.selectedItems.isAllSelected()){
      this.selectedItems.unSelectAll();
    }else{
      this.selectedItems.selectAll();
    }
  }

  return() {
    const { from, to } = transfer(this.selectedItems, this.availableItems);
    this.selectedItems = from;
    this.availableItems = to;
    this.selectedItemsChange.emit(this.selectedItems.totalItems);
  }
}

const transfer = (from: ListSelection, to: ListSelection) => {
  return {
    from: new ListSelectionImpl(
      from.totalItems.filter(x => !from.isSelected(x))
    ),
    to: new ListSelectionImpl([...from.selectedItems, ...to.totalItems])
  };
};
