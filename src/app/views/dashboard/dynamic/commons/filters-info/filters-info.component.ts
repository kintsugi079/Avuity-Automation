import { Component, Input, OnInit } from '@angular/core';
import { BaseMoment } from '../../../../../commons/base.moment';
import { TimeRange } from '../../../../../commons/dates';
import { Weekday } from '../../../../../commons/days';
import { DateRangeFilter } from '../../models/filters/date-range-filter';
import { Filter } from '../../models/filters/filter';
import { FilterType } from '../../models/filters/filter-type';
import { Filters } from '../../models/filters/filters';
import { IWidgetBll } from '../../models/widget.bll';

@Component({
  standalone: false,
  selector: 'filters-info',
  templateUrl: './filters-info.component.html',
  host: {
    'class': 'flex flex-row items-center gap-x-2'
  }
})
export class FiltersInfoComponent extends BaseMoment implements OnInit {

  @Input() filters!: Filters;

  @Input() bll!: IWidgetBll;

  line1?: string; // show as text full or folded

  line2?: string; // show as tooltip

  detail1?: string; // show line1 as detailed tooltip

  get rows(): Filter[][] {
    return this.filters.rows;
  }

  get fields(): Filter[] {
    return this.filters.fields;
  }

  get hasFilters(): boolean {
    return !!this.rows?.length;
  }

  constructor() {
    super();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.assets$.subscribe(res => {
      if (res) this.updateLines();
    }));
    this.onInitialize();
  }

  protected onInitialize(): void {
    // noop
  }

  protected updateLines(): void {
    const filters = this.fields.filter(x => x.visible && x.defaultValue);
    if (!filters.length) {
      return;
    }
    const primaryFilters = filters.filter(x => x.primary);
    const otherFilters = filters.filter(x => !x.primary);
    this.line1 = this.buildText(primaryFilters, ' | ');
    this.line2 = this.buildText(otherFilters, '\n');
    this.detail1 = this.buildText(primaryFilters, '\n', true);
  }

  private buildText(filters: Filter[], delimiter: string = '', expand?: boolean): string {
    let txt: string = '';
    const length = filters.length;
    for (let i = 0; i < length; i++) {
      const filter = filters[i];
      const value = filter.defaultValue;
      const type = filter.type;
      let info: string;
      switch (type) {
        case FilterType.Location:
        case FilterType.Building:
        case FilterType.Floor:
          info = this.getInfo(filter, expand);
          break;
        case FilterType.DateRange:
          {
            const df = filter as DateRangeFilter;
            info = df.getLabel(value);
          }
          break;
        case FilterType.TimeRange:
          {
            const range = value as TimeRange;
            info = `${range.startTime} - ${range.endTime}`;
          }
          break;
        case FilterType.Weekdays:
          {
            const weekdays: Weekday[] = this.bll.weekdayList || [];
            const list = weekdays.filter(x => value.includes(x.value)).map(x => x.label);
            info = list.join(', ');
          }
          break;
        default:
          break;
      }

      if (info) {
        txt = `${txt}${info}${delimiter}`;
      }

    }

    if (txt.endsWith(delimiter)) {
      txt = txt.substring(0, txt.length - delimiter.length);
    }

    return txt;
  }

  private getInfo(filter: Filter, expand?: boolean): string | undefined {
    const keys = filter['keys'];
    const listKey = keys.listKey;
    const valueKey = keys.valueKey;
    const labelKey = keys.labelKey;
    const list: any[] = this.bll[listKey];
    const selection = filter.defaultValue; // selection
    const multiple = filter.multiple;
    const primary = filter.primary;
    const length = list?.length;
    if (length) {
      if (multiple) {
        const all = length == selection.length;
        if (!expand && primary && all) {
          return keys.allText;
        }
        let info: string = '';
        const names = list.filter(x => selection.includes(x[valueKey])).map(x => x[labelKey]);
        const len = names.length;
        if (expand || !primary) {
          info = `${keys.label}${all ? ' (all)' : ''}: \n`;
          for (let i = 0; i < len; i++) {
            const x = names[i];
            const last = len - 1 == i;
            const newLine = (i + 1) % 5 == 0;
            const delimiter = last ? '\n' : newLine ? ',\n' : ', ';
            info = `${info}${x}${delimiter}`;
          }
        } else if (len > 1) {
          info = names.slice(0, 1).join(', ') + ` (+${len - 1} more)`;
        } else {
          info = names.join(', ');
        }
        return info;
      } else {
        const found = list.find(x => x[valueKey] == selection);
        return found ? found[labelKey] : '';
      }
    }
  }

}
