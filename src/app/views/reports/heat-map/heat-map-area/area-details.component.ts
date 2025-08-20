import { Component, Input, OnInit } from '@angular/core';
import { StorageService } from '../../../../services/storage/storage.service';

@Component({
  standalone: false,
  selector: 'app-area-details',
  templateUrl: './area-details.component.html',
  styleUrls: ['./area-details.component.scss']
})
export class AreaDetailsComponent implements OnInit {

  @Input() selectedArea: any;

  tempInF: boolean = true;

  constructor(private storage: StorageService) {
    // noop
  }

  async ngOnInit(): Promise<void> {
    await this.storage.getUser().then(async (res) => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
      }
    });
  }
}
