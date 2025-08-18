import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { Sort } from '@angular/material/sort';

export interface AreaItem {
  AreaId: string;
  AreaName: string;
  floorName: string;
  areaTypeName: string;
  neighborhoodId: string;
}

@Component({
  standalone: false,
  selector: 'app-dual-listbox',
  templateUrl: './dual-listbox.component.html',
  styleUrls: ['./dual-listbox.component.scss']
})
export class DualListboxComponent implements OnInit {
  @Input() availableAreas: AreaItem[] = [];
  @Input() assignedAreas: AreaItem[] = [];
  @Input() isLoading: boolean = false;
  @Output() areasChanged = new EventEmitter<{assigned: AreaItem[], available: AreaItem[]}>();

  // Available areas (left side)
  availableDataSource: MatTableDataSource<AreaItem>;
  availableSearchText: string = '';
  availableSelectedItems: AreaItem[] = [];
  availableDisplayedColumns = ['select', 'floorName', 'areaName', 'areaType'];

  // Assigned areas (right side)
  assignedDataSource: MatTableDataSource<AreaItem>;
  assignedSearchText: string = '';
  assignedSelectedItems: AreaItem[] = [];
  assignedDisplayedColumns = ['select', 'floorName', 'areaName', 'areaType'];

  // Statistics
  get availableCount(): number {
    return this.availableAreas.length;
  }

  get assignedCount(): number {
    return this.assignedAreas.length;
  }

  get availableSelectedCount(): number {
    return this.availableSelectedItems.length;
  }

  get assignedSelectedCount(): number {
    return this.assignedSelectedItems.length;
  }

  ngOnInit(): void {
    this.updateDataSources();
  }

  ngOnChanges() {
    this.updateDataSources();
  }

  private updateDataSources() {
    this.availableDataSource = new MatTableDataSource(this.availableAreas);
    this.assignedDataSource = new MatTableDataSource(this.assignedAreas);
  }

  // Available areas methods
  onAvailableSearchChange() {
    console.log('onAvailableSearchChange', this.availableSearchText);
    this.availableDataSource.data = this.availableAreas.filter(area =>
      area.AreaName.toLowerCase().includes(this.availableSearchText.toLowerCase()) ||
      area.floorName.toLowerCase().includes(this.availableSearchText.toLowerCase())
    );
  }

  onAvailableItemSelect(item: AreaItem, checked: boolean) {
    if (checked) {
      if (!this.availableSelectedItems.find(i => i.AreaId === item.AreaId)) {
        this.availableSelectedItems.push(item);
      }
    } else {
      this.availableSelectedItems = this.availableSelectedItems.filter(i => i.AreaId !== item.AreaId);
    }
  }

  onAvailableSelectAll(checked: boolean) {
    if (checked) {
      this.availableSelectedItems = [...this.availableDataSource.data];
    } else {
      this.availableSelectedItems = [];
    }
  }

  isAvailableItemSelected(item: AreaItem): boolean {
    return this.availableSelectedItems.some(i => i.AreaId === item.AreaId);
  }

  isAvailableAllSelected(): boolean {
    return this.availableDataSource.data.length > 0 && 
           this.availableSelectedItems.length === this.availableDataSource.data.length;
  }

  // Assigned areas methods
  onAssignedSearchChange() {
    this.assignedDataSource.data = this.assignedAreas.filter(area =>
      area.AreaName.toLowerCase().includes(this.assignedSearchText.toLowerCase()) ||
      area.floorName.toLowerCase().includes(this.assignedSearchText.toLowerCase())
    );
  }

  onAssignedItemSelect(item: AreaItem, checked: boolean) {
    if (checked) {
      if (!this.assignedSelectedItems.find(i => i.AreaId === item.AreaId)) {
        this.assignedSelectedItems.push(item);
      }
    } else {
      this.assignedSelectedItems = this.assignedSelectedItems.filter(i => i.AreaId !== item.AreaId);
    }
  }

  onAssignedSelectAll(checked: boolean) {
    if (checked) {
      this.assignedSelectedItems = [...this.assignedDataSource.data];
    } else {
      this.assignedSelectedItems = [];
    }
  }

  isAssignedItemSelected(item: AreaItem): boolean {
    return this.assignedSelectedItems.some(i => i.AreaId === item.AreaId);
  }

  isAssignedAllSelected(): boolean {
    return this.assignedDataSource.data.length > 0 && 
           this.assignedSelectedItems.length === this.assignedDataSource.data.length;
  }

  // Move items between lists
  moveToAssigned() {
    if (this.availableSelectedItems.length === 0) return;

    const newAssigned = [...this.assignedAreas, ...this.availableSelectedItems];
    const newAvailable = this.availableAreas.filter(area => 
      !this.availableSelectedItems.some(selected => selected.AreaId === area.AreaId)
    );

    this.availableSelectedItems = [];
    this.emitChanges(newAssigned, newAvailable);
    // Re-apply search filter after moving
    setTimeout(() => {
      this.onAvailableSearchChange();
      this.onAssignedSearchChange();
    }, 100);
  }

  moveToAvailable() {
    if (this.assignedSelectedItems.length === 0) return;

    const newAvailable = [...this.availableAreas, ...this.assignedSelectedItems];
    const newAssigned = this.assignedAreas.filter(area => 
      !this.assignedSelectedItems.some(selected => selected.AreaId === area.AreaId)
    );

    this.assignedSelectedItems = [];
    this.emitChanges(newAssigned, newAvailable);
    // Re-apply search filter after moving
    setTimeout(() => {
      this.onAvailableSearchChange();
      this.onAssignedSearchChange();
    }, 100);
  }

  moveAllToAssigned() {
    if (this.availableAreas.length === 0) return;

    const newAssigned = [...this.assignedAreas, ...this.availableAreas];
    const newAvailable: AreaItem[] = [];

    this.availableSelectedItems = [];
    this.emitChanges(newAssigned, newAvailable);
  }

  moveAllToAvailable() {
    if (this.assignedAreas.length === 0) return;

    const newAvailable = [...this.availableAreas, ...this.assignedAreas];
    const newAssigned: AreaItem[] = [];

    this.assignedSelectedItems = [];
    this.emitChanges(newAssigned, newAvailable);
  }

  private emitChanges(assigned: AreaItem[], available: AreaItem[]) {
    this.areasChanged.emit({ assigned, available });
  }

  // Sorting
  onAvailableSortChange(sort: Sort) {
    this.sortData(this.availableDataSource, sort);
  }

  onAssignedSortChange(sort: Sort) {
    this.sortData(this.assignedDataSource, sort);
  }

  private sortData(dataSource: MatTableDataSource<AreaItem>, sort: Sort) {
    if (!sort.active || sort.direction === '') {
      return;
    }

    dataSource.data = dataSource.data.sort((a: AreaItem, b: AreaItem) => {
      const isAsc = sort.direction === 'asc';
      switch (sort.active) {
        case 'floorName': return this.compare(a.floorName, b.floorName, isAsc);
        case 'areaName': return this.compare(a.AreaName, b.AreaName, isAsc);
        case 'areaType': return this.compare(a.areaTypeName, b.areaTypeName, isAsc);
        default: return 0;
      }
    });
  }

  private compare(a: string, b: string, isAsc: boolean) {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  }
} 