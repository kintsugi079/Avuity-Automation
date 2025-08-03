import { Component, Input } from '@angular/core';
import { Base } from '../../../../../commons/base';
import { DateRangeFilter } from '../../../../../views/dashboard/dynamic/models/filters/date-range-filter';
import { Filter } from '../../../../../views/dashboard/dynamic/models/filters/filter';
import { IPanel, ViewTab } from '../../../models/editor';
import { EditorService } from '../../../services/editor.service';
import { Fieldset, FieldType, Property, PropertyGroup } from '../properties.model';

@Component({
  standalone: false,
  selector: 'sheet',
  templateUrl: './sheet.component.html',
  styleUrls: ['./sheet.component.scss'],
  host: {
    'class': 'flex flex-col w-full'
  }
})
export class SheetComponent extends Base {

  @Input() groups: PropertyGroup[];

  Field = FieldType;

  constructor(private editor: EditorService) {
    super();
  }

  onChange(group: PropertyGroup | Fieldset, field: Property, event?: any): void {

    if (field.invalid) {
      return;
    }

    try {
      const type = field.type;
      const conf = group.config;
      const key = field.key;

      switch (type) {
        case FieldType.String:
        case FieldType.Style:
          conf[key] = field.control.value;
          break;
        case FieldType.Checkbox:
          conf[key] = event.checked;
          break;
        case FieldType.SingleSelect:
        case FieldType.MultiSelect:
        case FieldType.MultiSelectGroup:
          conf[key] = event;
          if (conf instanceof DateRangeFilter) {
            conf.updateRanges();
          }
          break;
        default:
          break;
      }

      if (conf instanceof Filter) {
        this.editor.emitFiltersUpdated(key);
      }

    } finally {
      this.update();
    }
  }

  private update(): void {
    this.editor.update();
  }

  onExpand(group: IPanel): void {
    group.expand = true;
    this.editor.panelExpansion = {
      tab: ViewTab.Properties,
      view: group.config?.type,
      panel: group.name,
      expanded: true
    };
  }

  onCollapse(group: IPanel): void {
    group.expand = false;
    const expand = this.editor.panelExpansion;
    if (expand.tab == ViewTab.Toolbox && expand.panel == group.name) {
      expand.expanded = false;
    }
  }

}
