import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { finalize, take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { SensorsBll } from '../sensors.bll';

@Component({
  standalone: true,
  selector: 'app-upload-sensors',
  templateUrl: './upload-sensors.page.html',
  styleUrls: ['./upload-sensors.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatRippleModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatPaginatorModule
  ],
  providers: [SensorsBll]
})
export class UploadSensorsPage extends BasePage implements OnInit {

  isOperationRunning: boolean = false;

  sensorTypes: any[];

  sensorTypeId: string;

  csvError: boolean;

  infoMessage: string;

  csvData: any[] = [];

  displayedColumns: string[] = [];

  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>();

  selectedFile: File | null = null;

  getUpdateStatus(row: any): string {
    if (row.updateStatus.includes('No Change')) {
      return 'no_change';
    } else if (row.updateStatus.includes('New Sensor.')) {
      return 'created';
    } else if (row.updateStatus.includes('Updated')) {
      return 'updated';
    } else {
      return 'error';
    }
  }

  constructor(public bll: SensorsBll) {
    super();
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isOperationRunning = res));

    this.addSubscription(this.bll.sensorTypes$.subscribe(res => {
      if (res) {
        this.sensorTypes = res;
        // Allow VUAI_SENSOR, MS_PIR, and OCCUPANCY_SENSOR (displayed as VUSENSOR)
        this.sensorTypes = this.sensorTypes
          .filter(sensorType => ['VUAI_SENSOR', 'MS_PIR', 'OCCUPANCY_SENSOR'].includes(sensorType.sensorTypeName))
          .map(st => ({
            ...st,
            sensorTypeDisplayName: st.sensorTypeName === 'OCCUPANCY_SENSOR' ? 'VUSENSOR' : st.sensorTypeName
          }));
        if (this.sensorTypes.length) {
          this.setDefaultSensorSelection();
        }
      }
    }));

    this.isOperationRunning = true;
    this.bll.loadAssets();
  }

  private setDefaultSensorSelection(): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      const sensor = this.sensorTypes.find(x => x.sensorTypeName == 'VUAI_SENSOR');
      if (sensor) {
        this.sensorTypeId = sensor.SensorTypeId;
      }
    });
  }

  onFileChange(event: Event): void {
    const element = event.target as HTMLInputElement;
    const fileList: FileList | null = element.files;
    if (fileList && fileList.length > 0) {
      this.selectedFile = fileList[0];
    } else {
      this.selectedFile = null;
    }

    if (this.selectedFile.type === 'text/csv' || this.selectedFile.name.endsWith('.csv')) {
      this.csvError = false;
    } else {
      this.csvError = true;
    }
    var reader = new FileReader();
    reader.onload = (e) => {
      const csvData = e.target.result as string;
      const rows = csvData.split('\n');
      this.displayedColumns = rows[0].split(',');
      this.displayedColumns = this.displayedColumns.map(column => column.replace(/^"|"$/g, ''));
      document.documentElement.style.setProperty('--number-of-columns', this.displayedColumns.length.toString());
      this.csvData = rows.slice(1).map(row => {
        const values = row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
        const data = this.displayedColumns.reduce((obj, column, index) => {
          obj[column] = values[index] ? values[index].replace(/^"|"$/g, '') : values[index];
          return obj;
        }, {});
        return data;
      });
      this.dataSource.data = this.csvData;
      this.infoMessage = `Total ${this.csvData.length - 1} items.`
    };
    reader.readAsText(this.selectedFile);
  }

  onSubmit(): void {

    this.isOperationRunning = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('SensorTypeId', this.sensorTypeId);

    const url: string = 'sensor/bulk-upload';

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.isOperationRunning = false;
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.showSnackbar({ message: 'Sensors Uploaded Successfully.', panelClass: 'success' });
          }

          this.displayedColumns = Object.keys(res.items[0]);
          this.displayedColumns = this.displayedColumns.map(column => column.replace(/^"|"$/g, ''));
          document.documentElement.style.setProperty('--number-of-columns', this.displayedColumns.length.toString());
          this.dataSource.data = res.items;
          let created = 0, updated = 0, errorCount = 0, noChange = 0;
          res.items.forEach(item => {
            item.class = this.getUpdateStatus(item);
            if (item.class == 'created') {
              created++;
            } else if (item.class == 'updated') {
              updated++;
            } else if (item.class == 'error') {
              errorCount++;
            } else {
              noChange++;
            }
          });

          this.infoMessage = `Total ${res.items.length} items. Created: ${created}, Updated: ${updated}, Error: ${errorCount}, No Change: ${noChange}`


          this.csvError = false;
          this.selectedFile = null;
          const inputFile = document.getElementById('file') as HTMLInputElement;
          if (inputFile) {
            inputFile.value = '';
          }

        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.bll.toast.showSnackbar({ message: error.error.message });
              break;
            default:
              this.bll.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'sensorsUploadSub');
  }

}
