import { Component, OnInit } from '@angular/core';
import { BasePage } from '../../commons/base.page';
import { StorageService } from '../../services/storage/storage.service';

@Component({
  standalone: false,
  selector: 'app-api-docs',
  templateUrl: './api-docs.page.html',
  styleUrls: ['./api-docs.page.scss']
})
export class ApiDocsPage extends BasePage implements OnInit {

  org: string;

  constructor(private storage: StorageService) {
    super()
  }

  ngOnInit(): void {
    this.org = this.storage.organization;
  }

}
