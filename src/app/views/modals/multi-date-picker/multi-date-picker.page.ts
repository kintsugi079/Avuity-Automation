import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { BasePage } from '../../../commons/base.page';
import { DeviceService } from '../../../services/device/device.service';
import { MatCalendar } from '@angular/material/datepicker';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';

@Component({
  standalone: false,
  selector: 'app-multi-date-picker',
  templateUrl: './multi-date-picker.page.html',
  styleUrls: ['./multi-date-picker.page.scss']
})
export class MultiDatePickerPage extends BasePage implements OnInit {

  @ViewChild(MatCalendar) calendar!: MatCalendar<Date>;
  
  @Input() selectedDates: Date[] = [];
  @Input() maxSelections: number = 10;
  @Input() minDate: Date;
  @Input() maxDate: Date;
  @Input() disabledDates: Date[] = [];

  isMobileDevice: boolean;

  constructor(
    private popoverController: PopoverController,
    private device: DeviceService
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    // Initialize with current date if no dates are selected
    if (!this.selectedDates || this.selectedDates.length === 0) {
      this.selectedDates = [];
    }
  }

  onDateClick(date: Date): void {
    if (!date) return;

    const dateStr = this.moment(date).format('YYYY-MM-DD');
    const existingIndex = this.selectedDates.findIndex(d => 
      this.moment(d).format('YYYY-MM-DD') === dateStr
    );

    if (existingIndex > -1) {
      // Remove date if already selected
      this.selectedDates.splice(existingIndex, 1);
    } else {
      // Add date if not at max limit
      if (this.selectedDates.length < this.maxSelections) {
        this.selectedDates.push(date);
      }
    }
    this.calendar?.updateTodaysDate()
  }

  onViewChanged(view: 'month' | 'year' | 'multi-year') {
    if (view !== 'month') {
      // force it back to year view
      this.calendar.currentView = 'year';
    }
  }
  
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    if (view === 'month') {
      const dateStr = this.moment(cellDate).format('YYYY-MM-DD');
      const isSelected = this.selectedDates.some(date => 
        this.moment(date).format('YYYY-MM-DD') === dateStr
      );
      
      if (isSelected) {
        return 'selected-date';
      }
    }
    return '';
  }

  filterDates = (date: Date | null): boolean => {
    if (!date) return false;

    // Check if date is in disabled dates
    const dateStr = this.moment(date).format('YYYY-MM-DD');
    const isDisabled = this.disabledDates.some(disabledDate => 
      this.moment(disabledDate).format('YYYY-MM-DD') === dateStr
    );

    if (isDisabled) return false;

    // Check min date
    if(this.minDate){
        this.minDate.setHours(0, 0, 0, 0);
    }
    if (this.minDate && date < this.minDate) return false;

    // Check max date
    if (this.maxDate && date > this.maxDate) return false;

    return true;
  }

  clearSelection(): void {
    this.selectedDates = [];
  }

  selectToday(): void {
    const today = new Date();
    if (this.filterDates(today) && this.selectedDates.length < this.maxSelections) {
      const todayStr = this.moment(today).format('YYYY-MM-DD');
      const isAlreadySelected = this.selectedDates.some(date => 
        this.moment(date).format('YYYY-MM-DD') === todayStr
      );
      
      if (!isAlreadySelected) {
        this.selectedDates.push(today);
      }
    }
  }

  closePopover(isClose?: boolean): void {
    const data = isClose ? undefined : this.selectedDates;
    this.popoverController.dismiss(data);
  }

  get selectedDatesCount(): number {
    return this.selectedDates.length;
  }

  get canSelectMore(): boolean {
    return this.selectedDates.length < this.maxSelections;
  }
} 