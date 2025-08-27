import { Component, OnInit } from '@angular/core';
import { StorageService } from '../../services/storage/storage.service';

@Component({
  standalone: false,
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss']
})
export class TabsPage implements OnInit {

  showTabs: boolean = true;

  constructor(private storage: StorageService) {
    // noop
  }

  ngOnInit(): void {
    this.storage.getUser().then((user: any) => {
      this.showTabs = !!user;
    })
  }

}
