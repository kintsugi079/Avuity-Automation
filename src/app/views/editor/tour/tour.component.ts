import { Component, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { IStepOption } from 'ngx-ui-tour-md-menu';
import { PageState, TourComponent as TourBase } from '../../../views/shared/tour/tour.component';
import { HotkeysComponent } from '../dialogs/hotkeys/hotkeys.component';

@Component({
  standalone: false,
  selector: 'tour',
  templateUrl: '../../../views/shared/tour/tour.component.html',
  styleUrls: ['../../../views/shared/tour/tour.component.scss']
})
export class TourComponent extends TourBase {

  constructor(protected injector: Injector) {
    super(injector);
  }

  protected getSteps(_state?: PageState): IStepOption[] {
    return [
      {
        anchorId: 'toolbarActions',
        title: 'Toolbar & Actions',
        content: 'Toolbar contains various actions. Frequently used actions are shown here and less used actions are collapsed into the three dots menu at right most.',
        isOptional: true
      },
      {
        anchorId: 'layoutSelect',
        title: 'Select Layout',
        content: 'Using this select control you can open any layout to modify, by default editor show the default layout.',
        isOptional: true
      },
      {
        anchorId: 'sideTabs',
        title: 'Tabs',
        content: 'Using these tabs (Explorer, Properties and Toolbox) you can able to see layout tree, properties of selected widget/layout and list of UI elements from where you can able to drag and drop into drop zone.',
        isOptional: true
      }
    ]
  }

  showHotkeys(): void {
    const dialog = this.injector.get(MatDialog);
    const data = { touring: true };
    dialog.open(HotkeysComponent, { data });
  }

}
