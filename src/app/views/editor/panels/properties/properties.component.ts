import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Base } from '../../../../commons/base';
import { getDateRanges } from '../../../../views/dashboard/dynamic/models/dates';
import { Filters } from '../../../../views/dashboard/dynamic/models/filters/filters';
import { Orientation } from '../../../../views/dashboard/dynamic/models/orientation';
import { ViewType, WidgetType } from '../../../../views/dashboard/dynamic/models/view-type';
import { Option } from '../../../../views/shared/models/options';
import { FilterType } from '../../../dashboard/dynamic/models/filters/filter-type';
import { IPanel } from '../../models/editor';
import { EditorService } from '../../services/editor.service';
import { legends, placeholders, tooltips } from './properties.data';
import {
  Fieldset,
  FieldType,
  GroupDesc,
  Property,
  PropertyDesc,
  PropertyGroup
} from './properties.model';

@Component({
  standalone:false,
  selector: 'properties',
  templateUrl: './properties.component.html',
  styleUrls: ['./properties.component.scss']
})
export class PropertiesComponent extends Base implements OnChanges {

  @Input() config: any; // selection

  groups: PropertyGroup[];

  get orientations(): Option[] {
    return Object.entries(Orientation).map(x => {
      return { name: x[0], value: x[1] } as Option;
    });
  }

  get type(): ViewType | WidgetType {
    return this.config.type;
  }

  get isRoot(): boolean {
    return this.config.id == this.editor.config?.id;
  }

  constructor(private editor: EditorService) {
    super();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const currentValue = changes.config?.currentValue;
    const previousValue = changes.config?.previousValue;
    if (currentValue && currentValue != previousValue) {
      this.createGroups();
    }
  }

  private createGroups(): void {
    const { config } = this;
    const groups = [];
    switch (this.type) {
      case ViewType.LinearLayout:
        {
          const styles = new PropertyGroup(config, 'styles', new GroupDesc('Styles', 'style'));
          styles['orientation'] = this.orientations;
          groups.push(styles);
          styles.fields = [
            new Property('Background Color', 'backgroundColor', FieldType.Color, config.backgroundColor),
            new Property(new PropertyDesc('Orientation', 'Select Orientation'), 'orientation', FieldType.SingleSelect, config.orientation, false, false, this.isRoot),
            new Property(new PropertyDesc('Padding', placeholders.gap, tooltips.gap), 'padding', FieldType.Style, config.padding),
            new Property(new PropertyDesc('Gap', placeholders.gap, tooltips.gap), 'gap', FieldType.Style, config.gap)
          ];

          const size = new PropertyGroup(config, 'size', new GroupDesc('Size', 'straighten'));
          groups.push(size);
          size.fields = [
            new Property('Grow', 'grow', FieldType.Checkbox, config.grow),
            new Property(new PropertyDesc('Width', placeholders.size, tooltips.size), 'width', FieldType.Style, config.width),
            new Property(new PropertyDesc('Height', placeholders.size, tooltips.size), 'height', FieldType.Style, config.height),
            new Property(new PropertyDesc('Min Width', placeholders.size, tooltips.size), 'minWidth', FieldType.Style, config.minWidth),
            new Property(new PropertyDesc('Min Height', placeholders.size, tooltips.size), 'minHeight', FieldType.Style, config.minHeight),
            new Property(new PropertyDesc('Max Width', placeholders.size, tooltips.size), 'maxWidth', FieldType.Style, config.maxWidth),
            new Property(new PropertyDesc('Max Height', placeholders.size, tooltips.size), 'maxHeight', FieldType.Style, config.maxHeight)
          ];
        }
        break;
      case WidgetType.LocationPerformance:
        {
          const styles = new PropertyGroup(config, 'styles', new GroupDesc('Styles', 'style'));
          groups.push(styles);
          styles.fields = [
            new Property('Title Color', 'titleColor', FieldType.Color, config.titleColor),
            new Property('Subtitle Color', 'subtitleColor', FieldType.Color, config.subtitleColor),
            new Property('Background Color', 'backgroundColor', FieldType.Color, config.backgroundColor),
            new Property(new PropertyDesc('Width', placeholders.size, tooltips.size), 'width', FieldType.Style, config.width),
            new Property(new PropertyDesc('Height', placeholders.size, tooltips.size), 'height', FieldType.Style, config.height)
          ];

          const settings = new PropertyGroup(config, 'settings', new GroupDesc('Settings', 'settings'));
          groups.push(settings);
          settings.fields = [
            new Property('Title', 'title', FieldType.String, config.title),
            new Property('Chart Label Color', 'chartTitileColor', FieldType.Color, config.chartTitileColor),
            // new Property('Show Filters', 'showFilters', FieldType.Checkbox, config.showFilters),
            new Property('Show Page Link', 'showPageLink', FieldType.Checkbox, config.showPageLink),
            new Property(new PropertyDesc('Page URL', placeholders.pageUrl, tooltips.pageUrl), 'pageUrl', FieldType.String, config.pageUrl),
            new Property(new PropertyDesc('Canvas Height', placeholders.canvasHeight, tooltips.canvasHeight), 'canvasHeight', FieldType.Style, config.canvasHeight)
          ];

          this.addFiltersGroup(groups);
        }
        break;
      case WidgetType.MostBookedFloors:
        {
          const styles = new PropertyGroup(config, 'styles', new GroupDesc('Styles', 'style'));
          groups.push(styles);
          styles.fields = [
            new Property('Title Color', 'titleColor', FieldType.Color, config.titleColor),
            new Property('Subtitle Color', 'subtitleColor', FieldType.Color, config.subtitleColor),
            new Property('Background Color', 'backgroundColor', FieldType.Color, config.backgroundColor),
            new Property(new PropertyDesc('Width', placeholders.size, tooltips.size), 'width', FieldType.Style, config.width),
            new Property(new PropertyDesc('Height', placeholders.size, tooltips.size), 'height', FieldType.Style, config.height)
          ];

          const settings = new PropertyGroup(config, 'settings', new GroupDesc('Settings', 'settings'));
          groups.push(settings);
          settings.fields = [
            new Property('Title', 'title', FieldType.String, config.title),
            new Property('Chart Label Color', 'chartTitileColor', FieldType.Color, config.chartTitileColor),
            new Property('Show Filters', 'showFilters', FieldType.Checkbox, config.showFilters),
            new Property('Show Page Link', 'showPageLink', FieldType.Checkbox, config.showPageLink),
            new Property(new PropertyDesc('Page URL', placeholders.pageUrl, tooltips.pageUrl), 'pageUrl', FieldType.String, config.pageUrl),
            new Property(new PropertyDesc('Canvas Height', placeholders.canvasHeight, tooltips.canvasHeight), 'canvasHeight', FieldType.Style, config.canvasHeight)
          ];

          this.addFiltersGroup(groups);
        }
        break;
      case ViewType.Unknown:
      default:
        break;
    }
    this.setExpansion(groups);
    this.groups = groups;
  }

  private addFiltersGroup(groups: PropertyGroup[]): void {
    const { config } = this;
    const group = new PropertyGroup(config, 'filters', new GroupDesc('Filters', 'manage_search'));
    groups.push(group);
    const sets = [];

    const filters = config.filters as Filters;
    const rows = filters.rows;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const length = row?.length;
      if (!length) {
        continue;
      }

      for (let j = 0; j < length; j++) {
        const filter = row[j];
        const type = filter.type;
        const legend = legends[type] || type;
        const set = new Fieldset(filter, legend);
        const fields = [
          new Property(new PropertyDesc('Visible', null, tooltips.visible), 'visible', FieldType.Checkbox, filter.visible),
          new Property(new PropertyDesc('Primary', null, tooltips.primary), 'primary', FieldType.Checkbox, filter.primary),
          // new Property(new PropertyDesc('Required', null, tooltips.required), 'required', FieldType.Checkbox, filter.required)
        ];
        switch (type) {
          case FilterType.AreaCategory:
          case FilterType.AreaType:
          case FilterType.Building:
          case FilterType.Floor:
            // fields.push(new Property('Select Multiple', 'multiple', FieldType.Checkbox, filter.multiple));
            break;
          case FilterType.DateRange:
            const df = filter as any;
            set['ranges'] = getDateRanges();
            fields.push(
              new Property(new PropertyDesc('Select Ranges', 'Select Ranges'), 'ranges', FieldType.MultiSelect, df.ranges)
            );
            break;
          default:
            break;
        }
        set.fields = fields;
        sets.push(set);
      }
    }
    group.fields = sets;
  }

  private setExpansion(groups: IPanel[]): void {
    const expand = this.editor.panelExpansion;
    if (!groups.length) {
      return;
    }
    const panel = expand?.panel;
    let group: IPanel;
    if (panel && expand.expanded && expand.view == this.type) {
      group = groups.find(x => x.name == panel);
    }
    if (!group) {
      group = groups[0];
    }
    group.expand = true;
  }

}
