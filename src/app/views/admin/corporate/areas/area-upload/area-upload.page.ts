import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { finalize, take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';

@Component({
  standalone: true,
  selector: 'app-area-upload',
  templateUrl: './area-upload.page.html',
  styleUrls: ['./area-upload.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatPaginatorModule,
    MatRippleModule,
    MatSortModule,
    MatTableModule
  ]
})
export class AreaUploadPage extends BasePage {

  isOperationRunning: boolean = false;

  csvError: boolean;

  errorMessage: string;

  infoMessage: string;

  csvData: any[] = [];

  displayedColumns: string[] = [];

  areaDataSource: MatTableDataSource<any> = new MatTableDataSource<any>();

  selectedFile: File | null = null;

  getUpdateStatus(row: any): string {
    if (row.updateStatus.includes('No change')) {
      return 'no_change';
    } else if (row.updateStatus.includes('Updated')) {
      return 'updated';
    } else {
      return 'error';
    }
  }

  constructor(private toast: ToastService,
    private api: ApiService) {
    super();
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
      this.errorMessage = 'Only files with these extensions are allowed: csv.';
    }
    var reader = new FileReader();
    reader.onload = (e) => {
      const csvData = e.target.result as string;
      const rows = csvData.split('\n');
      this.displayedColumns = rows[0].split(',');
      document.documentElement.style.setProperty('--number-of-columns', this.displayedColumns.length.toString());
      this.csvData = rows.slice(1).map(row => {
        const values = row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
        const data = this.displayedColumns.reduce((obj, column, index) => {
          obj[column] = values[index] ? values[index].replace(/^"|"$/g, '') : values[index];
          return obj;
        }, {});

        // Validate email if Bookable = 1 and o365_name != AreaId
        if (data['Is Bookable'] == '1' && data['o365_name'] != data['Area ID']) {
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(data['o365_name'])) {
            this.csvError = true;
            this.errorMessage = `The email address provided in the o365_name field for the highlighted row(s) is invalid. Please ensure it follows the correct email format.`;
            data['class'] = 'error';
          }
        }

        return data;
      }).filter(row => row !== null); // Filter out invalid rows
      this.areaDataSource.data = this.csvData;
      this.infoMessage = `Total ${this.csvData.length} items.`
    };
    reader.readAsText(this.selectedFile);
  }

  onSubmit(): void {

    this.isOperationRunning = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    const url: string = 'area/bulk-upload';

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.isOperationRunning = false;
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Areas Uploaded Successfully.', panelClass: 'success' });
          }

          this.displayedColumns = Object.keys(res.items[0]);
          document.documentElement.style.setProperty('--number-of-columns', this.displayedColumns.length.toString());
          this.areaDataSource.data = res.items;
          let updated = 0, errorCount = 0, noChange = 0;
          res.items.forEach(item => {
            item.class = this.getUpdateStatus(item);
            if (item.class == 'updated') {
              updated++;
            } else if (item.class == 'error') {
              errorCount++;
            } else {
              noChange++;
            }
          });

          this.infoMessage = `Total ${res.items.length} items. Updated: ${updated}, Error: ${errorCount}, No Change: ${noChange}`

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
              this.toast.showSnackbar({ message: error.error.message });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'areaUploadSub');
  }

}
