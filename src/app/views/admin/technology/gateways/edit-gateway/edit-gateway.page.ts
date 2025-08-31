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
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { MatSearchMultiSelectComponent } from '../../../../../views/shared/fields/material/search-multi-select/search-multi-select.component';
import { Option } from '../../../../../views/shared/models/options';
import { GatewaysBll } from '../gateways.bll';
import { Gateway, Network } from '../gateways.model';
import { EditGatewayBll } from './edit-gateway.bll';

@Component({
  standalone: true,
  selector: 'app-edit-gateway',
  templateUrl: './edit-gateway.page.html',
  styleUrls: ['./edit-gateway.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatTabsModule,
    MatSearchMultiSelectComponent
  ],
  providers: [GatewaysBll, EditGatewayBll]
})
export class EditGatewayPage extends BasePage implements OnInit {

  @ViewChild(MatTabGroup) mtGroup?: MatTabGroup;

  selectedIndex: number;

  form: FormGroup;

  busy: boolean;

  id: string | null = null;

  vuai_gateway_id: string;

  isLoading: boolean;

  gateway: Gateway;

  GatewayId: string;

  NetworkId: string;

  GatewayCode: string;

  GatewayName: string;

  GatewayMAC: string;

  GatewayModel: string;

  SignalLvl: string;

  SwitchandPort: string;

  IsMapped: any = 0;

  Monitored: any = 0;

  IsDown: any = 0;

  Channel: any;

  Power: string;

  Debug: any = 0;

  ServiceRestart: any = 0;

  PowerCycle: any = 0;

  LogDump: any = 0;

  LogDumpOff: any = 1;

  Reboot: any = 0;

  UrlModels: string = '';

  UrlCount: string;

  UrlProcess: string;

  UrlFirmware: string;

  AssetEnabled: any = 0;

  Logging: any = 1;

  EnableWifi: any = 0;

  WifiSSID: string;

  WifiPassword: string;

  mvmt_threshold: string;

  VUAI_ADV_CONFIG: boolean = false;

  // New fields
  G_mvmt_threshold: number = 95; // Default value: 95, Range: 0-100
  gmvmt_lower: number = 70; // Default value: 70, Range: 0-100
  gmvmt_upper: number = 100; // Default value: 100, Range: 0-100
  confidence_lower: number = 0.1; // Default value: 0.1, Range: 0-1 (float)
  confidence_upper: number = 0.5; // Default value: 0.5, Range: 0-1 (float)
  NMSThreshold: number = 0.2; // Default value: 0.2, Range: 0-1 (float)
  EnhaNumer: number = 0.5; // Default value: 0.5, Range: 0-1 (float)
  livefw: number = 1;

  channels: any[];

  powers: any[];

  networks: Network[] = [];

  sensors: Option[];

  sensorIds: string[] = [];

  dataSourceNotes: MatTableDataSource<any>;

  innerDisplayedColumns: string[] = [
    'note',
    'ts',
    'star'
  ];

  get gatewayData(): Gateway {
    return this.gateway;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return canSave;
  }

  get valid(): boolean {
    return !isNullOrWhitespace(this.Channel) &&
      this.G_mvmt_threshold >= 0 && this.G_mvmt_threshold <= 100 &&
      this.gmvmt_lower >= 0 && this.gmvmt_lower <= 100 &&
      this.gmvmt_upper >= 0 && this.gmvmt_upper <= 100 &&
      this.confidence_lower >= 0 && this.confidence_lower <= 1 &&
      this.confidence_upper >= 0 && this.confidence_upper <= 1 &&
      this.NMSThreshold >= 0 && this.NMSThreshold <= 1 &&
      this.EnhaNumer >= 0 && this.EnhaNumer <= 1;
  }

  constructor(
    private router: Router,
    public gatewaysBll: GatewaysBll,
    private formBuilder: FormBuilder,
    private cdr: ChangeDetectorRef,
    public bll: EditGatewayBll
  ) {
    super(bll);
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));

    this.id = this.bll.route.snapshot.paramMap.get('id');

    this.createForm();
    const sensorsControl = this.getControl('sensors');
    this.addSubscription(sensorsControl.valueChanges
      .subscribe(sensors => {
        this.bll.sensors$.subscribe(res => {

          const sensors = res;

          this.sensors = sensors.map(x => {
            return { name: x.SensorId, value: x.SensorId };
          });

          this.sensors.unshift({ name: '*', value: '*' });

          const control = this.getControl('sensors');
          const ids: string[] = this.get('sensors') || [];
          const selection = this.sensors.filter(x => ids.includes(x.value)).map(x => x.value);
          control.setValue(selection);
        });
      }));

    // Subject to control the order of execution
    const executionOrderSubject = new Subject<void>();

    // Subscribe to gateway$ to trigger channel fetching after gateway data is loaded
    this.addSubscription(
      this.bll.gateway$.subscribe(res => {
        if (res) {
          this.gateway = res[0];
          this.Channel = Number(this.gateway.vuaiGateway.Channel).toString();
          this.Debug = this.gateway.vuaiGateway.Debug == '1' ? true : false;
          this.Power = this.gateway.power;
          this.UrlModels = this.gateway.vuaiGateway.UrlModels;
          this.UrlCount = this.gateway.vuaiGateway.UrlCount;
          this.UrlProcess = this.gateway.vuaiGateway.UrlProcess;
          this.UrlFirmware = this.gateway.vuaiGateway.UrlFirmware;
          this.mvmt_threshold = this.gateway.vuaiGateway.mvmt_threshold;
          this.AssetEnabled = this.gateway.vuaiGateway.assetEnabled == '1' ? true : false;
          this.Logging = this.gateway.vuaiGateway.logging == '1' ? true : false;
          this.EnableWifi = this.gateway.vuaiGateway.enable_wifi == '1' ? true : false;
          if (this.EnableWifi) {
            this.WifiSSID = this.gateway.vuaiGateway.wifi_ssid;
            this.WifiPassword = this.gateway.vuaiGateway.wifi_password;
          }

          this.VUAI_ADV_CONFIG = this.gateway.VUAI_ADV_CONFIG === 1 ? true : false;
          this.G_mvmt_threshold = this.gateway.vuaiGateway.G_mvmt_threshold ?? 0;
          this.gmvmt_lower = this.gateway.vuaiGateway.gmvmt_lower ?? 70;
          this.gmvmt_upper = this.gateway.vuaiGateway.gmvmt_upper ?? 100;
          this.confidence_lower = this.gateway.vuaiGateway.confidence_lower ?? 0.1;
          this.confidence_upper = this.gateway.vuaiGateway.confidence_upper ?? 0.5;
          this.NMSThreshold = this.gateway.vuaiGateway.NMSThreshold ?? 0.2;
          this.EnhaNumer = this.gateway.vuaiGateway.EnhaNumer ?? 0.5;
          this.livefw = this.gateway.vuaiGateway.livefw ?? 1;

          this.GatewayId = this.gateway.GatewayId;
          this.NetworkId = this.gateway.NetworkId;
          this.GatewayCode = this.getValidValue(this.gateway.gatewayCode);
          this.GatewayName = this.getValidValue(this.gateway.gatewayName);
          this.GatewayMAC = this.getValidValue(this.gateway.gatewayMAC);
          this.GatewayModel = this.getValidValue(this.gateway.gatewayModel);
          this.SignalLvl = this.getValidValue(this.gateway.signalLvl, '0');
          this.SwitchandPort = this.getValidValue(this.gateway.switch_and_port);
          this.IsMapped = this.gateway.isMapped == '1' ? true : false;
          this.Monitored = this.gateway.isMonitored == '1' ? true : false;
          this.IsDown = this.gateway.is_down == '1' ? true : false;
          this.Reboot = this.gateway.vuaiGateway.reboot || 0;

          this.vuai_gateway_id = this.gateway?.vuaiGateway?.Id ?? '';

          if (this.gateway.vuaiGateway.sensors) {
            const ids = this.gateway.vuaiGateway.sensors.split(','); // Convert the comma-separated string to an array
            this.form.get('sensors')?.setValue(ids); // Set the value of the sensors form control
          }

          const to = setTimeout(() => {
            clearTimeout(to);
            if (this.isDestroyed) {
              return;
            }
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

    // Subscribe to executionOrderSubject to trigger getChannels
    this.addSubscription(
      executionOrderSubject.subscribe(() => {
        this.bll.getChannels(); // Trigger fetching channels
      })
    );

    // Subscribe to channels$ to trigger power fetching after channels data is loaded
    this.addSubscription(
      this.bll.channels$.subscribe(res => {
        if (res) {
          this.channels = res;
          this.bll.getPowers(); // Trigger fetching powers
        }
      })
    );

    // Subscribe to powers$ to get the power data
    this.addSubscription(
      this.bll.powers$.subscribe(res => {
        if (res) {
          this.powers = res;
        }
      })
    );

    this.addSubscription(
      this.gatewaysBll.networks$.subscribe(res => {
        if (res) {
          this.networks = res;
        }
      })
    );

    // Start the process by getting the gateway data
    this.bll.getGateway(this.id);
    this.gatewaysBll.loadAssets();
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
      sensors: []
    });
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  getTimestamp(ts): string {
    return ts ? this.moment(ts).format('MMM DD, YYYY, hh:mm A') : '';
  }

  onCancel() {
    this.router.navigate(['/gateways']);
  }

  onTabChanged(e: any) {
    this.selectedIndex = e.index;
    this.cdr.detectChanges();
  }

  onUpdateVuai(): void {
    this.busy = true;
    let url = 'vuai-gateway/create';
    const formData = new FormData();

    if (this.selectedIndex === 0) {
      if (this.vuai_gateway_id != '') {
        url = 'vuai-gateway/update';
        formData.append('Id', this.vuai_gateway_id);
      }

      const selectedSensorIds = this.form.get('sensors')?.value;

      formData.append('GatewayId', this.GatewayId);
      formData.append('Channel', this.Channel);
      formData.append('Debug', this.Debug ? '1' : '0');
      formData.append('reboot', this.Reboot);
      formData.append('power', this.Power);
      formData.append('UrlModels', this.UrlModels);
      formData.append('UrlCount', this.UrlCount);
      formData.append('UrlProcess', this.UrlProcess);
      formData.append('UrlFirmware', this.UrlFirmware);
      formData.append('mvmt_threshold', this.mvmt_threshold);
      formData.append('isMonitored', this.Monitored ? '1' : '0');
      formData.append('logging', this.Logging ? '1' : '0');
      formData.append('assetEnabled', this.AssetEnabled ? '1' : '0');
      formData.append('sensors', selectedSensorIds);
      formData.append('enable_wifi', this.EnableWifi ? '1' : '0');
      formData.append('wifi_ssid', this.WifiSSID);
      formData.append('wifi_password', this.WifiPassword);

    } else if (this.selectedIndex === 2) {
      if (this.vuai_gateway_id != '') {
        url = 'vuai-gateway/advance-config-update';
        formData.append('GatewayId', this.GatewayId);
      }

      formData.append('G_mvmt_threshold', this.G_mvmt_threshold.toString());
      formData.append('gmvmt_lower', this.gmvmt_lower.toString());
      formData.append('gmvmt_upper', this.gmvmt_upper.toString());
      formData.append('confidence_lower', this.confidence_lower.toString());
      formData.append('confidence_upper', this.confidence_upper.toString());
      formData.append('NMSThreshold', this.NMSThreshold.toString());
      formData.append('EnhaNumer', this.EnhaNumer.toString());
      formData.append('livefw', this.livefw.toString());
    }
    else {

      url = 'gateway/update';

      formData.append('NetworkId', this.NetworkId);
      formData.append('GatewayId', this.GatewayId);
      formData.append('gatewayCode', this.GatewayCode);
      formData.append('gatewayName', this.GatewayName);
      formData.append('gatewayModel', this.GatewayModel);
      formData.append('isMapped', this.IsMapped ? '1' : '0');
      formData.append('signalLvl', this.SignalLvl);
      formData.append('power', '');
      formData.append('is_down', this.IsDown ? '1' : '0');
      formData.append('switch_and_port', this.SwitchandPort);
      formData.append('isMonitored', this.Monitored ? '1' : '0');
    }

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = 'Updated successfully';
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/gateways/view-gateway', this.GatewayId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveGatewaySub');
  }

  onUpdatePir(): void {
    this.busy = true;
    let url = 'gateway/update';
    const formData = new FormData();

    formData.append('NetworkId', this.NetworkId);
    formData.append('GatewayId', this.GatewayId);
    formData.append('gatewayCode', this.GatewayCode);
    formData.append('gatewayName', this.GatewayName);
    formData.append('gatewayMAC', this.GatewayMAC);
    formData.append('gatewayModel', this.GatewayModel);
    formData.append('isMapped', this.IsMapped ? '1' : '0');
    formData.append('signalLvl', this.SignalLvl);
    formData.append('switch_and_port', this.SwitchandPort);
    formData.append('power', '');
    formData.append('is_down', this.IsDown ? '1' : '0');
    formData.append('isMonitored', this.Monitored ? '1' : '0');

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = 'Updated successfully';
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });

          this.router.navigate(['/gateways/view-gateway', this.GatewayId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveGatewaySub');
  }

  onUpdateMsPir(): void {
    this.busy = true;
    let url = 'gateway/update';
    const formData = new FormData();

    formData.append('NetworkId', this.NetworkId);
    formData.append('GatewayId', this.GatewayId);
    formData.append('gatewayName', this.GatewayName);
    formData.append('isMapped', this.IsMapped ? '1' : '0');
    formData.append('is_down', this.IsDown ? '1' : '0');
    formData.append('isMonitored', this.Monitored ? '1' : '0');

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          this.bll.toast.showSnackbar({ message: 'Updated successfully', panelClass: 'success' });
          this.router.navigate(['/gateways/view-gateway', this.GatewayId]);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveGatewaySub');
  }

}
