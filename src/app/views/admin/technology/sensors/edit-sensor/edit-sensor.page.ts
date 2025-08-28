import { CommonModule } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatTabGroup, MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { isNullOrWhitespace, isUndefined } from '../../../../../utils/utils';
import { MotionZoneMapModule } from '../../../../components/motion-zone-map/motion-zone-map.module';
import { MatSearchMultiSelectComponent } from '../../../../shared/fields/material/search-multi-select/search-multi-select.component';
import { Option } from '../../../../shared/models/options';
import { SensorsBll } from '../sensors.bll';
import { AdvanceVuAiSensor, Network, Sensor, SensorConfiguration, VuAiSensor } from '../sensors.model';
import { EditSensorBll } from './edit-sensor.bll';

@Component({
  standalone: true,
  selector: 'app-edit-sensor',
  templateUrl: './edit-sensor.page.html',
  styleUrls: ['./edit-sensor.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatTabsModule,
    MatSearchMultiSelectComponent,
    MotionZoneMapModule
  ],
  providers: [SensorsBll, EditSensorBll]
})
export class EditSensorPage extends BasePage implements OnInit {

  @ViewChild(MatTabGroup) mtGroup: MatTabGroup;

  selectedIndex: number;

  form: FormGroup;

  busy: boolean;

  id: string | null = null;

  isLoading: boolean;

  sensor: Sensor;

  SensorId: string;

  timeZone: string;

  debug: boolean = false;

  acr: boolean = false;

  mapped: boolean = false;

  monitored: boolean = false;

  down: boolean = false;

  batterySupport: boolean = false;

  reboot: boolean = false;

  enableAudio: boolean = false;

  enableWifi: boolean = false;

  debugMode: boolean = false;

  imageUpload: boolean = false;

  vuaiSensor: VuAiSensor;

  advanceVuAiSensor: AdvanceVuAiSensor;

  sensorConfiguration: SensorConfiguration;

  networks: Network[] = [];

  issues: Option[];

  sensorIds: string[] = [];

  dataSourceNotes: MatTableDataSource<any>;

  VUAI_ADV_CONFIG: boolean = false;

  MOTIONZONE_MAP_DEBUG_ENABLED: boolean = false;

  imageCapturedAt: string;

  image_upload: boolean = false;

  sensorIdValue: string;

  areaIdValue: string;

  areaMotionZoneIdValue: string;

  areasArray = [];

  viewOnlyFlag = false;

  motionZoneMap: boolean = false;

  coordinate: string;

  get allowed(): boolean {
    return true;
  }

  innerDisplayedColumns = [
    'note',
    'ts',
    'star'
  ];

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return canSave;
  }

  get valid(): boolean {
    if (this.sensor.sensorTypeName === 'MONNIT_PIR') {
      return !isNullOrWhitespace(this.sensor.NetworkId)
    }
    else if (this.sensor.sensorTypeName === 'OCCUPANCY_SENSOR') {
      if (this.selectedIndex === 0) {
        return !isNullOrWhitespace(this.sensorConfiguration.mode)
          && !isNullOrWhitespace(this.sensorConfiguration.frequency)
          && !isNullOrWhitespace(this.sensorConfiguration.firmware)
          && !isNullOrWhitespace(this.sensorConfiguration.api_url)
          && !isNullOrWhitespace(this.sensorConfiguration.api_config)
          && !isNullOrWhitespace(this.sensorConfiguration.api_preview)
      }
      else if (this.selectedIndex === 2) {
        return !isNullOrWhitespace(this.sensor.NetworkId)
      }
    }
    else if (this.sensor.sensorTypeName === 'VUAI_SENSOR') {
      if (this.selectedIndex === 0) {
        return !isNullOrWhitespace(this.vuaiSensor.activities_interval)
          && (!isUndefined(this.vuaiSensor.exposure) && parseInt(this.vuaiSensor.exposure) >= 0)
          && !isNullOrWhitespace(this.vuaiSensor.mode)
          && !isNullOrWhitespace(this.vuaiSensor.start_time)
          && !isNullOrWhitespace(this.vuaiSensor.end_time)
          && !isNullOrWhitespace(this.vuaiSensor.BatteryTypeId)
      }
      else if (this.selectedIndex === 2) {
        return !isNullOrWhitespace(this.sensor.NetworkId)
      }
      else if (this.selectedIndex === 3) {
        return !isNullOrWhitespace(this.advanceVuAiSensor.quantization)
          && !isNullOrWhitespace(this.advanceVuAiSensor.retry)
      }
    }
    else if (this.sensor.sensorTypeName === 'XOVIS_SENSOR') {
      if (this.selectedIndex === 0) {
        return !isNullOrWhitespace(this.sensorConfiguration.mode)
          && !isNullOrWhitespace(this.sensorConfiguration.frequency)
          && !isNullOrWhitespace(this.sensorConfiguration.firmware)
          && !isNullOrWhitespace(this.sensorConfiguration.api_url)
          && !isNullOrWhitespace(this.sensorConfiguration.api_config)
          && !isNullOrWhitespace(this.sensorConfiguration.api_preview)
      }
      else if (this.selectedIndex === 1) {
        return !isNullOrWhitespace(this.sensor.NetworkId)
      }
    }
    else if (this.sensor.sensorTypeName === 'MS_PIR') {
      return !isNullOrWhitespace(this.sensor.sensorName)
    }
    return false;
  }

  get notifyImageReverse(): boolean {
    const id = (this.sensor?.SensorId || '').toUpperCase();
    if (id.startsWith('BA:BD:C2:')) {
      return true;
    }
    if (id.startsWith('BA:BA:C2:08:')) {
      const arr: string[] = id.split(':');
      return +(arr[4] + arr[5]) > 5000;
    }
    return false;
  }

  constructor(
    public bll: EditSensorBll,
    private route: ActivatedRoute,
    private router: Router,
    public sensorsBll: SensorsBll,
    private formBuilder: FormBuilder,
    private toast: ToastService,
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {
    super(bll);
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    this.id = this.route.snapshot.paramMap.get('id');

    this.createForm();
    const sensorsControl = this.getControl('issues');

    this.addSubscription(
      this.sensorsBll.issues$.subscribe(res => {

        const issues = res;

        // Convert the object to an array of key-value pairs
        const options = Object.keys(issues).map(key => {
          return { key, value: issues[key] };
        });

        this.issues = options.map(x => {
          return { name: x.value, value: x.key };
        });

        const control = this.getControl('issues');
        const ids: string[] = this.get('issues') || [];
        const selection = this.issues.filter(x => ids.includes(x.value)).map(x => x.value);
        control.setValue(selection);
      }));

    // Subject to control the order of execution
    const executionOrderSubject = new Subject<void>();

    // Subscribe to sensor$ to trigger channel fetching after sensor data is loaded
    this.addSubscription(
      this.bll.sensor$.subscribe(res => {
        if (res) {

          this.sensor = res[0];
          this.sensorsBll.loadAssets(this.sensor.NetworkId, this.sensor.SensorId);

          this.sensorIdValue = this.sensor.SensorId;
          this.areaIdValue = this.sensor.AreaId;
          if (this.sensor.layerGroup && this.sensor.layerGroup.length > 0) {
            this.areaMotionZoneIdValue = this.sensor.layerGroup[0].MotionZoneId;
          }
          this.viewOnlyFlag = false;
          this.MOTIONZONE_MAP_DEBUG_ENABLED = this.sensor.MOTIONZONE_MAP_DEBUG_ENABLED === 1 ? true : false;
          this.imageCapturedAt = this.sensor.sensorConfiguration?.ts;
          this.motionZoneMap = true;

          this.VUAI_ADV_CONFIG = this.sensor.VUAI_ADV_CONFIG === 1 ? true : false;
          this.image_upload = this.sensor.image_upload === 1 ? true : false;

          this.timeZone = this.sensor.timeZone;
          this.sensor.direction = this.sensor.direction ?? '0';

          this.vuaiSensor = {
            Id: this.sensor?.vuaiSensor?.Id ?? '',
            SensorId: this.sensor?.SensorId ?? '',
            quantization: this.sensor?.vuaiSensor?.quantization ?? '',
            activities_interval: this.sensor?.vuaiSensor?.activities_interval ?? '',
            debug: this.sensor?.vuaiSensor?.debug ?? '',
            image_upload: this.sensor?.vuaiSensor?.image_upload ?? '',
            exposure: this.sensor?.vuaiSensor?.exposure ?? '',
            model: '',
            retry: this.sensor?.vuaiSensor?.retry ?? '',
            mode: this.sensor?.vuaiSensor?.mode ?? '',
            start_time: this.sensor?.vuaiSensor?.start_time ?? '',
            end_time: this.sensor?.vuaiSensor?.end_time ?? '',
            url_firmware: this.sensor?.vuaiSensor?.url_firmware ?? '',
            status: null,
            channel: this.sensor?.vuaiSensor?.channel ?? '',
            power: this.sensor?.vuaiSensor?.power ?? '',
            BatteryTypeId: this.sensor?.vuaiSensor?.BatteryTypeId ?? '',
            nearest_1: null,
            nearest_2: null,
            nearest_3: null,
            acr: this.sensor?.vuaiSensor?.acr ?? '',
            used_amp_hours: null,
            is_over_active: '',
            re_battery: '',
            re_battery_date: null,
            camera_mask: this.sensor?.vuaiSensor?.camera_mask ?? '',
            ParentSensorId: null,
            VuAiSensorTypeId: this.sensor?.vuaiSensor?.VuAiSensorTypeId ?? '',
            repeatImageUpload: '',
            imageUploadTs: null,
            resolution: '',
            VuAiSensorTypeName: this.sensor?.vuaiSensor?.VuAiSensorTypeName ?? ''
          };

          this.advanceVuAiSensor = {
            VuAiSensorId: this.sensor?.vuaiSensor?.Id ?? '',
            quantization: this.sensor?.vuaiSensor?.quantization ?? '',
            retry: this.sensor?.vuaiSensor?.retry ?? '',
            model: this.sensor?.vuaiSensor?.model ?? '',
            url_firmware: this.sensor?.vuaiSensor?.url_firmware ?? '',
            used_amp_hours: this.sensor?.vuaiSensor?.used_amp_hours ?? '',
            resolution: Number(this.sensor?.vuaiSensor?.resolution) ?? 1
          };

          this.sensorConfiguration = {
            SensorId: this.sensor?.SensorId ?? '',
            api_url: this.sensor?.sensorConfiguration?.api_url ?? '',
            api_wifi: this.sensor?.sensorConfiguration?.api_wifi ?? '',
            api_config: this.sensor?.sensorConfiguration?.api_config ?? '',
            api_preview: this.sensor?.sensorConfiguration?.api_preview ?? '',
            mode: this.sensor?.sensorConfiguration?.mode ?? '',
            threshold: '',
            size: this.sensor?.sensorConfiguration?.size ?? '',
            timeout: this.sensor?.sensorConfiguration?.timeout ?? '',
            skipped_frames_thresh: this.sensor?.sensorConfiguration?.skipped_frames_thresh ?? '',
            door_x: this.sensor?.sensorConfiguration?.door_x ?? '',
            door_y: this.sensor?.sensorConfiguration?.door_y ?? '',
            sample_step_interval: this.sensor?.sensorConfiguration?.sample_step_interval ?? '',
            diff_roi_distance: this.sensor?.sensorConfiguration?.diff_roi_distance ?? '',
            diff_trig_timeout: this.sensor?.sensorConfiguration?.diff_trig_timeout ?? '',
            diff_trig_sensitivity: this.sensor?.sensorConfiguration?.diff_trig_sensitivity ?? '',
            door_h: this.sensor?.sensorConfiguration?.door_h ?? '',
            door_w: this.sensor?.sensorConfiguration?.door_w ?? '',
            door_m: this.sensor?.sensorConfiguration?.door_m ?? '',
            frequency: this.sensor?.sensorConfiguration?.frequency ?? '',
            min_human_width: this.sensor?.sensorConfiguration?.min_human_width ?? '',
            min_human_area: this.sensor?.sensorConfiguration?.min_human_area ?? '',
            max_human_area: this.sensor?.sensorConfiguration?.max_human_area ?? '',
            occupancy_min_blob: this.sensor?.sensorConfiguration?.occupancy_min_blob ?? '',
            occupancy_max_blob: this.sensor?.sensorConfiguration?.occupancy_max_blob ?? '',
            preview: this.sensor?.sensorConfiguration?.preview ?? '',
            firmware: this.sensor?.sensorConfiguration?.firmware ?? '',
            reboot: this.sensor?.sensorConfiguration?.reboot ?? '',
            wifi_file_size: '',
            wifi_command: '',
            debug: this.sensor?.sensorConfiguration?.debug ?? '',
            enable_audio: this.sensor?.sensorConfiguration?.enable_audio ?? '',
            enable_wifi: this.sensor?.sensorConfiguration?.enable_wifi ?? '',
            enable_video: '',
            enable_api: '',
            image: null,
            min_brightness: '',
            debug_blur_intensity: '',
            enable_offline_cache: '',
            upload_enable: '',
            upload_url: null,
            api_models: this.sensor?.sensorConfiguration?.api_models ?? '',
            api_process: this.sensor?.sensorConfiguration?.api_process ?? '',
            wifi_ssid: this.sensor?.sensorConfiguration?.wifi_ssid ?? '',
            wifi_password: this.sensor?.sensorConfiguration?.wifi_password ?? '',
            mvmt_threshold: this.sensor?.sensorConfiguration?.mvmt_threshold ?? '',
            uptime: null,
            storage: '',
            ts: null
          };

          this.SensorId = this.sensor?.SensorId ?? '';
          this.debug = this.vuaiSensor.debug === '1' ? true : false;
          this.acr = this.vuaiSensor.acr === '1' ? true : false;
          this.imageUpload = this.vuaiSensor.image_upload === '1' ? true : false;
          this.mapped = this.sensor.isMapped === '1' ? true : false;
          this.monitored = this.sensor.isMonitored === '1' ? true : false;
          this.down = this.sensor.is_down === '1' ? true : false;
          this.batterySupport = this.sensor.batterySupport === '1' ? true : false;
          this.reboot = this.sensorConfiguration.reboot === '1' ? true : false;
          this.enableAudio = this.sensorConfiguration.enable_audio === '1' ? true : false;
          this.enableWifi = this.sensorConfiguration.enable_wifi === '1' ? true : false;
          this.debugMode = this.sensorConfiguration.debug === '1' ? true : false;

          if (this.sensor.issue) {
            this.form.get('issues')?.setValue(this.sensor.issue); // Set the value of the sensors form control
          }

          const to = setTimeout(() => {
            clearTimeout(to);
            this.selectedIndex = 0;
            this.cdr.detectChanges();  // Ensure Angular detects changes
            if (this.mtGroup) {
              this.mtGroup.realignInkBar();  // Realign the ink bar
            }
          }, 100);

          executionOrderSubject.next(); // Trigger the next step
        }
      })
    );

    this.addSubscription(
      this.sensorsBll.networks$.subscribe(res => {
        if (res) {
          this.networks = res;
        }
      })
    );

    // Start the process by getting the gateway data
    this.bll.getSensor(this.id);
    this.bll.generateTimeOptions();
  }

  getValidValue(value: any, defaultValue: string = ''): string {
    return (value && value !== 'null') ? value : defaultValue;
  }

  onSortChange(sort: Sort): void {
    this.dataSourceNotes.data = this.dataSourceNotes.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'note' && direction) {
        const x = a.note;
        const y = b.note;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.ts;
        const y = b.ts;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      issues: [],
    });
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  getTimestamp(ts: any): string {
    return ts ? this.moment(ts).format('MMM DD, YYYY, hh:mm A') : '';
  }

  onCancel(): void {
    this.router.navigate(['/sensors']);
  }

  onTabChanged(e: any): void {
    this.selectedIndex = e.index;
    this.cdr.detectChanges();
  }

  onUpdateVuAiSensor(): void {
    this.busy = true;
    let url = 'vu-ai-sensor/update';
    const formData = new FormData();

    formData.append('Id', this.vuaiSensor.Id);
    formData.append('activities_interval', this.vuaiSensor.activities_interval);
    formData.append('exposure', this.vuaiSensor.exposure);
    formData.append('quantization', this.vuaiSensor.quantization);
    formData.append('retry', this.vuaiSensor.retry);
    formData.append('mode', this.vuaiSensor.mode);
    formData.append('timeZone', this.timeZone);
    formData.append('start_time', this.vuaiSensor.start_time);
    formData.append('end_time', this.vuaiSensor.end_time);
    formData.append('url_firmware', this.vuaiSensor.url_firmware);
    formData.append('channel', this.vuaiSensor.channel);
    formData.append('power', this.vuaiSensor.power);
    formData.append('BatteryTypeId', this.vuaiSensor.BatteryTypeId);
    formData.append('camera_mask', this.vuaiSensor.camera_mask);
    formData.append('debug', this.debug ? '1' : '0');
    formData.append('image_upload', this.imageUpload ? '1' : '0');
    formData.append('acr', this.acr ? '1' : '0');

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Updated successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/sensors/view-sensor', this.SensorId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveSensorSub');
  }

  onUpdateSensor(): void {
    this.busy = true;
    let url = 'sensor/update';
    const formData = new FormData();

    const selectedIssueIds = this.form.get('issues')?.value;

    formData.append('NetworkId', this.sensor.NetworkId);
    formData.append('SensorId', this.sensor.SensorId);
    formData.append('SensorTypeId', this.sensor.SensorTypeId);
    formData.append('sensorCode', this.sensor.sensorCode);
    formData.append('sensorName', this.sensor.sensorName);
    formData.append('ip', this.sensor.ip);
    formData.append('AreaId', this.sensor.AreaId ?? '');
    formData.append('DepartmentId', this.sensor.DepartmentId ?? '');
    formData.append('isMapped', this.mapped ? '1' : '0');
    formData.append('isMonitored', this.monitored ? '1' : '0');
    formData.append('rssiTolerance', this.sensor.rssiTolerance ?? '');
    formData.append('is_down', this.down ? '1' : '0');
    if (this.sensor?.sensorTypeName === 'OCCUPANCY_SENSOR') {
      formData.append('switch_and_port', this.sensor.switch_and_port);
    }
    else {
      formData.append('switch_and_port', '');
    }
    formData.append('batterySupport', this.batterySupport ? '1' : '0');
    formData.append('issue', selectedIssueIds);

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Updated successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/sensors/view-sensor', this.SensorId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'updateSensorSub');
  }

  onUpdateSensorConfiguration(): void {
    this.busy = true;
    let url = 'sensor-configuration/update';
    const formData = new FormData();

    formData.append('SensorId', this.sensor.SensorId);
    formData.append('reboot', this.reboot ? '1' : '0');
    formData.append('enable_audio', this.enableAudio ? '1' : '0');
    formData.append('preview', this.sensorConfiguration.preview);
    formData.append('enable_wifi', this.enableWifi ? '1' : '0');
    formData.append('wifi_ssid', this.sensorConfiguration.wifi_ssid);
    formData.append('wifi_password', this.sensorConfiguration.wifi_password);
    formData.append('mode', this.sensorConfiguration.mode);
    formData.append('debug', this.debugMode ? '1' : '0');
    formData.append('frequency', this.sensorConfiguration.frequency);
    formData.append('mvmt_threshold', this.sensorConfiguration.mvmt_threshold);
    formData.append('firmware', this.sensorConfiguration.firmware);
    formData.append('api_url', this.sensorConfiguration.api_url);
    formData.append('api_wifi', this.sensorConfiguration.api_wifi);
    formData.append('api_config', this.sensorConfiguration.api_config);
    formData.append('api_preview', this.sensorConfiguration.api_preview);
    formData.append('api_models', this.sensorConfiguration.api_models);
    formData.append('api_process', this.sensorConfiguration.api_process);
    formData.append('size', this.sensorConfiguration.size);
    formData.append('timeout', this.sensorConfiguration.timeout);
    formData.append('skipped_frames_thresh', this.sensorConfiguration.skipped_frames_thresh);
    formData.append('occupancy_min_blob', this.sensorConfiguration.occupancy_min_blob);
    formData.append('occupancy_max_blob', this.sensorConfiguration.occupancy_max_blob);
    formData.append('door_m', this.sensorConfiguration.door_m);
    formData.append('door_x', this.sensorConfiguration.door_x);
    formData.append('door_y', this.sensorConfiguration.door_y);
    formData.append('door_h', this.sensorConfiguration.door_h);
    formData.append('door_w', this.sensorConfiguration.door_w);
    formData.append('min_human_width', this.sensorConfiguration.min_human_width);
    formData.append('min_human_area', this.sensorConfiguration.min_human_area);
    formData.append('max_human_area', this.sensorConfiguration.max_human_area);
    formData.append('sample_step_interval', this.sensorConfiguration.sample_step_interval);
    formData.append('diff_roi_distance', this.sensorConfiguration.diff_roi_distance);
    formData.append('diff_trig_timeout', this.sensorConfiguration.diff_trig_timeout);
    formData.append('diff_trig_sensitivity', this.sensorConfiguration.diff_trig_sensitivity);

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Updated successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/sensors/view-sensor', this.SensorId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'updateSensorConfigurationSub');
  }

  onUpdateAdvanceVuAISensor(): void {
    this.busy = true;
    let url = 'vu-ai-sensor/advance-config-update';
    const formData = new FormData();

    formData.append('Id', this.advanceVuAiSensor.VuAiSensorId);
    formData.append('quantization', this.advanceVuAiSensor.quantization);
    formData.append('retry', this.advanceVuAiSensor.retry);
    formData.append('model', this.advanceVuAiSensor.model);
    formData.append('url_firmware', this.advanceVuAiSensor.url_firmware);
    formData.append('used_amp_hours', this.advanceVuAiSensor.used_amp_hours);
    formData.append('resolution', this.advanceVuAiSensor.resolution.toString());

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Updated successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/sensors/view-sensor', this.SensorId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'updateAdvanceVuAISensorSub');
  }

  onPurgeImage(): void {
    this.busy = true;
    let url = 'sensor-configuration/purge-image';
    const formData = new FormData();

    formData.append('SensorId', this.sensor.SensorId);

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Images cleared';
          this.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/sensors/view-sensor', this.SensorId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'savePurgeImageSub');
  }

  handleSaveMotionZone(_event: any): void {
    // Handle save event
  }

  handleSensorConfigLoad(_event: any): void {
    // Handle load event
  }

}
