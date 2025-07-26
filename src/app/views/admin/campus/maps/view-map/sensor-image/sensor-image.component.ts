import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Base } from '../../../../../../commons/base';
import { StorageService } from '../../../../../../services/storage/storage.service';
import { toBoolean } from '../../../../../../utils/utils';

interface DialogData {
  readonly url: string;
  readonly sensor?: string;
}

@Component({
  standalone: false,
  selector: 'sensor-image',
  templateUrl: './sensor-image.component.html',
  styleUrls: ['./sensor-image.component.scss']
})
export class SensorImageComponent extends Base {

  isLoading: boolean = true;

  private _imageUpload: boolean;

  get canView(): boolean {
    return this._imageUpload;
  }

  get title(): string {
    const txt = 'Sensor Image';
    const sensor = this.data.sensor;
    return sensor ? `${txt} - ${sensor}` : txt;
  }

  constructor(@Inject(MAT_DIALOG_DATA) public data: DialogData, private storage: StorageService) {
    super();
    this.storage.getUser().then((res: any) => {
      this._imageUpload = toBoolean(res?.imageUpload);
      if (!this.canView) {
        this.isLoading = false;
      }
    });
  }

}
