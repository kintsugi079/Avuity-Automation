import { CommonModule } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, PopoverController } from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';
import { FilterPipeModule } from '../../../../pipes/filter/filter.pipe.module';

@Component({
  selector: 'app-search-select',
  templateUrl: './search-select.component.html',
  styleUrls: ['./search-select.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    FilterPipeModule
  ]
})
export class SearchSelectComponent implements OnInit, OnDestroy {

  @ViewChild('search') search: any;

  @Input() items: any[];

  @Input() hasGroup: boolean = false;

  @Input() itemList$: Observable<any[]>;

  selectedItem: any;

  searchText: string;

  listSubscription: Subscription;

  constructor(private popoverController: PopoverController) {
    // Do nothing
  }

  ngOnInit(): void {
    this.listSubscription = this.itemList$?.pipe().subscribe((items) => {
      this.items = items;
    })
  }

  ionViewDidEnter() {
    this.search.setFocus();
  }

  selectItem(item: any) {
    this.selectedItem = item;
    this.popoverController.dismiss(item);
  }

  ngOnDestroy(): void {
    if (this.listSubscription) {
      this.listSubscription.unsubscribe();
    }
  }

}
