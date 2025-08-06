import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'app-search-select',
  templateUrl: './search-select.component.html',
  styleUrls: ['./search-select.component.scss']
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
