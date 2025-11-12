import { CommonModule } from '@angular/common';
import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { IonicModule } from '@ionic/angular';
import { BasePage } from '../../../../commons/base.page';
import { IFile, ImageFileValidation } from '../../../../commons/file-wrap';
import { ColorComponent } from '../../../../views/shared/fields/color/color.component';
import { ImageFileComponent } from '../../../../views/shared/fields/img-file/img-file.component';
import { BrandInfoBll } from './brand-info.bll';

@Component({
  standalone: true,
  selector: 'app-brand-info',
  templateUrl: './brand-info.page.html',
  styleUrls: ['./brand-info.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ColorComponent,
    MatButtonModule,
    MatFormFieldModule,
    ImageFileComponent
  ],
  providers: [BrandInfoBll]
})
export class BrandInfoPage extends BasePage implements OnInit {

  @ViewChildren(ImageFileComponent) imgFiles!: QueryList<ImageFileComponent>;

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  readonly logoFileValidation: ImageFileValidation = {
    name: {},
    size: { max: 200 } // in KB
  };

  brandInfo: any = { color: '#cccccc', color2: '#cccccc' };

  private initialValues: any;

  private files: { [key: string]: IFile } = {};

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canReset(): boolean {
    return this.form.dirty;
  }

  get canSave(): boolean {
    const canSave = !this.isOperationRunning && this.form.valid;
    return canSave && this.form.dirty;
  }

  constructor(
    private formBuilder: FormBuilder,
    public bll: BrandInfoBll
  ) {
    super(bll);
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.addSubscription(this.bll.brandInfo$.subscribe(x => {
      this.brandInfo = x;
      x.logo = `data:${x.brandLogoImgType};base64,${x.logo}`;
      x.mainLogo = `data:${x.brandMainLogoImgType};base64,${x.mainLogo}`;
      if (x.reset) {
        this.onReset(x);
      } else {
        this.updateForm(x);
      }
    }));
    this.bll.loadBrandInfo();
  }

  private createForm(): void {
    const a = this.brandInfo;
    this.form = this.formBuilder.group({
      color: [a.color, Validators.required],
      color2: [a.color2, Validators.required],
      logo: [a.logo, Validators.required],
      mainLogo: [a.mainLogo, Validators.required],
      supportConfigLink: [a.supportConfigLink, Validators.pattern('^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$')],
      supportConfigEmail: [a.supportConfigEmail, Validators.email]
    });
    this.storeValues();
  }

  private storeValues(): void {
    this.initialValues = this.form.getRawValue();
  }

  private updateForm(brandInfo: any): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      control.setValue(brandInfo[x]);
    });
    this.storeValues();
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  hasError(key: string, validation: string): boolean {
    return this.getControl(key).hasError(validation);
  }

  onLoad(file: IFile, key: string): void {
    this.files[key] = file;
  }

  onReset(data: any = this.initialValues): void {
    this.form.reset(data, { emitEvent: false });
    this.imgFiles.forEach(x => x.clear(true));
  }

  onSave(): void {
    const data = this.form.getRawValue();
    data.files = this.files;
    this.bll.saveBrandInfo(data);
  }

}
