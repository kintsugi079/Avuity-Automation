import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BaseMoment } from '../../../../../commons/base.moment';
import { Property } from '../../../../../commons/property';
import { evaluate } from '../../../../../utils/utils';
import { AlertInstance, SurveyLine } from '../alerts.model';

interface DialogData {
  instance: AlertInstance;
}

@Component({
  standalone: false,
  selector: 'app-view-survey',
  templateUrl: './view-survey.component.html',
  styleUrls: ['./view-survey.component.scss']
})
export class ViewSurveyComponent extends BaseMoment implements OnInit {

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get instance(): AlertInstance {
    return this.data.instance;
  }

  constructor(@Inject(MAT_DIALOG_DATA) public data: DialogData) {
    super();
  }

  ngOnInit(): void {
    const survey = this.instance.survey;
    if (!survey) {
      return;
    }
    const detail = [];
    Object.entries(survey).forEach(x => {
      const key = x[0];
      const data = new SurveyLine(x[1]);
      const row = new Property(key, data.question, evaluate(data.answer));
      key == 'cleanliness' ? detail.unshift(row) : detail.push(row);
    });
    this.detail = detail;
  }

}
