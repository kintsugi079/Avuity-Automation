import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { StorageService } from '../../../../services/storage/storage.service';

@Component({
  standalone: true,
  selector: 'app-area-details',
  templateUrl: './area-details.component.html',
  styleUrls: ['./area-details.component.scss'],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class AreaDetailsComponent implements OnInit {

  @Input() selectedArea: any;

  tempInF: boolean = true;

  constructor(private storage: StorageService) {
    // noop
  }

  async ngOnInit(): Promise<void> {
    await this.storage.getUser().then((res) => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
      }
    });
  }
}
