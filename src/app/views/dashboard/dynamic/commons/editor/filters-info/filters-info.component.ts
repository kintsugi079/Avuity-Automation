import { Component } from '@angular/core';
import { EditorService } from '../../../../../../views/editor/services/editor.service';
import { FiltersInfoComponent as CoreFiltersInfoComponent } from '../../filters-info/filters-info.component';

@Component({
  standalone: false,
  selector: 'filters-info',
  templateUrl: '../../filters-info/filters-info.component.html',
  host: {
    'class': 'flex flex-row items-center gap-x-2'
  }
})
export class FiltersInfoComponent extends CoreFiltersInfoComponent {

  constructor(private editor: EditorService) {
    super();
  }

  protected onInitialize(): void {
    this.addSubscription(this.editor.event.updateFilters$.subscribe((_key: string) => {
      this.updateLines();
    }));
  }

}
