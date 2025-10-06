import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatListModule } from '@angular/material/list';
import { IonicModule } from '@ionic/angular';
import { BasePage } from '../../commons/base.page';
import { StorageService } from '../../services/storage/storage.service';

@Component({
  standalone: true,
  selector: 'app-api-docs',
  templateUrl: './api-docs.page.html',
  styleUrls: ['./api-docs.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatCardModule,
    MatExpansionModule,
    MatListModule
  ]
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
