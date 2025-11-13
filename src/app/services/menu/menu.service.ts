import { Injectable } from '@angular/core';
import { ActivatedRoute, ActivationEnd, NavigationEnd, Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { take } from 'rxjs';
import { Base } from '../../commons/base';
import { copy } from '../../utils/copy';
import { ApiService } from '../api/api.service';
import { StorageService } from '../storage/storage.service';
import { appPages, commandCenterPages, PageView } from './menu.pages';

@Injectable({
  providedIn: 'root'
})
export class MenuService extends Base {

  pages: PageView[] = [];

  private initializing: boolean;

  private selection: string;

  private accessRoles: any;

  private _authPages: PageView[] = [];

  get authPages(): PageView[] {
    return this._authPages;
  }

  constructor(
    private router: Router,
    private api: ApiService,
    private menu: MenuController,
    private route: ActivatedRoute,
    private storage: StorageService
  ) {
    super();
    this.checkCurrentRoute();
  }

  private checkCurrentRoute(): void {
    this.addSubscription(this.router.events
      .subscribe(event => {
        if (event instanceof ActivationEnd) {
          const noMenu = this.has('noMenu');
          this.enable(!noMenu);
        } else if (event instanceof NavigationEnd) {
          if (this.has('noAuth')) {
            delete this.accessRoles;
            this._authPages.length = 0;
            return;
          }
          this.updateSelection();
        }
      }));
  }

  has(key: string): boolean {
    let child = this.route.firstChild;
    while (child) {
      if (child.firstChild) {
        child = child.firstChild;
      } else {
        const data = child.snapshot.data;
        return data ? data[key] : false;
      }
    }
    return false;
  }

  enable(enable: boolean): void {
    this.menu.enable(enable);
  }

  isEnabled(): Promise<boolean> {
    return this.menu.isEnabled();
  }

  changePage(url: string): void {
    if (url.startsWith('http')) {
      // Legacy support
      window.open(url, '_self');
      return;
    }
    const state = this.router.url;
    if (url == state) {
      return;
    }
    if (url.startsWith('/admin/') && url != '/admin/client-dashboard') {
      window.history.pushState({}, 'Client Dashboard', '#/admin/client-dashboard');
    } else if (state == '/home' && url != '/home') {
      window.history.pushState({}, 'Home', '#/home');
    }
    this.router.navigate([url], { replaceUrl: true });
  }

  async loadAccessRoles(): Promise<any> {
    if (this.accessRoles) {
      return this.accessRoles;
    }
    this.accessRoles = await this.storage.getAccessRole();
    if (this.accessRoles) {
      return this.accessRoles;
    }
    return new Promise((resolve, _reject) => {
      const url: string = 'user/access-roles';
      this.addSubscription(this.api.get(url).pipe(take(1)).subscribe((res: any) => {
        this.accessRoles = res.access_roles;
        this.storage.setUserHierarchy(res.hierarchy);
        this.storage.setAccessRole(this.accessRoles);
        this.storage.setAllowedLocations(res.allowed_locations);
        resolve(this.accessRoles);
      }), 'accessRolesSub');
    });
  }

  update(commandCenter?: boolean): void {

    if (this.initializing) {
      return;
    }

    this.initializing = true;
    delete this.selection;

    // Check command center pages   
    if (commandCenter) {
      const p: PageView[] = copy(commandCenterPages);
      const org = this.storage.organization;
      if (org) {
        p.forEach((page: PageView) => {
          page.url = page.url.replace('organization', org);
        });
      }
      this.storage.getUser().then(usr => {
        if (!['ADMIN', 'SUPER_ADMIN', 'AVUITY_ADMIN'].includes(usr.role) || usr.role == 'SUPPORT') {
          p.splice(p.findIndex(sub => sub.id === 'firmware-management'), 1);
          p.splice(p.findIndex(sub => sub.id === 'firmware-deployment'), 1);
          p.splice(p.findIndex(sub => sub.id === 'network-types'), 1);
          p.splice(p.findIndex(sub => sub.id === 'battery-types'), 1);
        }
        this._authPages = [...p];
        this.pages = p;
        this.initializing = false;
        this.updateSelection();
      });
    } else {
      const p: PageView[] = copy(appPages);
      const url: string = 'user/access-roles';
      this.addSubscription(this.api.get(url).pipe(take(1)).subscribe((res: any) => {

        const accessRoles = res.access_roles;
        this.accessRoles = accessRoles;
        this.storage.setUserHierarchy(res.hierarchy);
        this.storage.setAccessRole(accessRoles);
        this.storage.setAllowedLocations(res.allowed_locations);

        const org = this.storage.organization;
        if (org) {
          p.forEach((page: PageView) => {
            page.url = page.url.replace('organization', org);
            if (page.pages) {
              page.pages.forEach((subPage) => {
                subPage.url = subPage.url.replace('organization', org);
                if (subPage.pages) {
                  subPage.pages.forEach((ssp) => {
                    ssp.url = ssp.url.replace('organization', org);
                  });
                }
              });
            }
          })
        }

        if (accessRoles) {
          //#region set admin access
          let count = 0;
          p.forEach((page: PageView) => {
            if (page.id === 'admin') {
              if (!accessRoles.ALERT || accessRoles.ALERT.findIndex(item => item === 'alertView')) {
                let i = page.pages.findIndex(sub => sub.id === 'alerts');
                page.pages.splice(i, 1);
                count++;
              }
              //#region set campus access
              if (!accessRoles.CAMPUS) {
                let i = page.pages.findIndex(sub => sub.id === 'campus');
                page.pages.splice(i, 1);
                count++;
              } else {
                let subCount = 0
                let i = page.pages.findIndex(sub => sub.id === 'campus');
                if (accessRoles.CAMPUS.findIndex((c: any) => c.includes('locationView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'locations');
                  page.pages[i].pages.splice(index, 1);
                  subCount++;
                }
                if (accessRoles.CAMPUS.findIndex((c: any) => c.includes('buildingView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'buildings');
                  page.pages[i].pages.splice(index, 1);
                  subCount++;
                }
                if (accessRoles.CAMPUS.findIndex((c: any) => c.includes('floorView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'floors');
                  page.pages[i].pages.splice(index, 1);
                  subCount++;
                }
                if (accessRoles.CAMPUS.findIndex((c: any) => c.includes('neighborhoodView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'neighborhoods');
                  page.pages[i].pages.splice(index, 1);
                  subCount++;
                }
                if (accessRoles.CAMPUS.findIndex((c: any) => c.includes('mapView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'maps');
                  page.pages[i].pages.splice(index, 1);
                  subCount++;
                }
                if (subCount == 5) {
                  page.pages.splice(i, 1);
                }
              }
              //#endregion set campus access

              //#region set corporate access
              if (!accessRoles.CORPORATE) {
                let i = page.pages.findIndex(sub => sub.id === 'corporate');
                page.pages.splice(i, 1);
                count++;
              }
              else {
                let i = page.pages.findIndex(sub => sub.id === 'corporate');
                if (accessRoles.CORPORATE.findIndex((c: any) => c.includes('businessDivisionView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'business-division');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.CORPORATE.findIndex((c: any) => c.includes('availabilityDashboard')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'availability-dashboard-configs');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.CORPORATE.findIndex((c: any) => c.includes('areaView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'areas');
                  page.pages[i].pages.splice(index, 1);
                  let index2 = page.pages[i].pages.findIndex(sub => sub.id === 'area-types');
                  page.pages[i].pages.splice(index2, 1);
                  let index3 = page.pages[i].pages.findIndex(sub => sub.id === 'area-categories');
                  page.pages[i].pages.splice(index3, 1);
                  let index4 = page.pages[i].pages.findIndex(sub => sub.id === 'amenities');
                  page.pages[i].pages.splice(index4, 1);
                  let index5 = page.pages[i].pages.findIndex(sub => sub.id === 'area-groups');
                  page.pages[i].pages.splice(index5, 1);
                }
              }
              //#endregion set corporate access

              //#region set system access
              if (!accessRoles.SYSTEM) {
                let i = page.pages.findIndex(sub => sub.id === 'system');
                page.pages.splice(i, 1);
                count++;
              } else {
                let i = page.pages.findIndex(sub => sub.id === 'system');
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('systemParamView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'system-params');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('notificationView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'notifications');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('webhookConfigView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'webhooks');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('userManage')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'users');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('userTypeView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'user-roles');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('userGroupView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'booking-restrictions');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('bookingStandardView')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'booking-standards');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('bookingReminderConfig')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'booking-reminder-email-config');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('brandUpdate')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'brand-info');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('dataMapper')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'data-mapper');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.SYSTEM.findIndex((c: any) => c.includes('vuBookConfig')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'sso-config');
                  page.pages[i].pages.splice(index, 1);
                }
              }
              //#endregion set system access

              //#region set technology access
              if (!accessRoles.TECHNOLOGY) {
                let i = page.pages.findIndex(sub => sub.id === 'technology');
                page.pages.splice(i, 1);
              } else {
                let i = page.pages.findIndex(sub => sub.id === 'technology');
                if (accessRoles.TECHNOLOGY.findIndex((c: any) => c.includes('networkManage')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'networks');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.TECHNOLOGY.findIndex((c: any) => c.includes('gatewayManage')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'gateways');
                  page.pages[i].pages.splice(index, 1);
                }
                if (accessRoles.TECHNOLOGY.findIndex((c: any) => c.includes('sensorManage')) == -1) {
                  let index = page.pages[i].pages.findIndex(sub => sub.id === 'sensors');
                  page.pages[i].pages.splice(index, 1);
                }
              }

              if (!accessRoles.TECHNOLOGY || !accessRoles.TECHNOLOGY.includes('assetManage')) {
                let i = p.findIndex(sub => sub.id === 'asset-tracking');
                p.splice(i, 1);
              }

              //#endregion set technology access

              if (!accessRoles.TEMPERATURE_ALERT) {
                let i = page.pages.findIndex(sub => sub.id === 'temperature-alerts');
                page.pages.splice(i, 1);
                count++;
              }

              if (!accessRoles.VUBOOK || accessRoles.VUBOOK.findIndex(item => item === 'configureImage') == -1) {
                let i = page.pages.findIndex(sub => sub.id === 'vubook');
                page.pages.splice(i, 1);
                count++;
              }

              //#region set wayfinder access
              if (!accessRoles.WAYFINDER) {
                const i = page.pages.findIndex(sub => sub.id === 'wayfinder');
                page.pages.splice(i, 1);
                count++;
              } else {
                const i = page.pages.findIndex(sub => sub.id === 'wayfinder');
                if (accessRoles.WAYFINDER.findIndex((c: any) => c.includes('wayfinderConfig')) == -1) {
                  const index = page.pages[i].pages.findIndex(sub => sub.id == 'wayfinder-configs');
                  page.pages[i].pages.splice(index, 1);
                }
              }
              //#endregion set wayfinder access

              if (!accessRoles.GYMOCCUPANCY || accessRoles.GYMOCCUPANCY.findIndex(item => item === 'gymOccupancy') == -1) {
                let i = page.pages.findIndex(sub => sub.id === 'gym-occupancy');
                page.pages.splice(i, 1);
                count++;
              }

            }
          })

          let adminIndx = p.findIndex(sub => sub.id === 'admin');
          if (adminIndx > -1 && p[adminIndx].pages?.length == 0) {
            p.splice(adminIndx, 1);
          }
          //#endregion set admin access

          if (!accessRoles.CURRENT_OCC_MAP) {
            let i = p.findIndex(sub => sub.id === 'current-occupancy');
            p.splice(i, 1);
          }
          //#region set reports access
          let subCount = 0
          let i = p.findIndex(sub => sub.id === 'reports');

          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'executiveDashboard') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'executive-dashboard');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'heatmap') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'heat-map');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'workstationUsage') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'workstation-usage');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'sensorDashboard') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'sensor-dashboard');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'locationPerformance') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'location-performance');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'hotelingDashboard') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'booking-dashboard');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'areaCategoryAnalysis') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'area-category-analysis');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'hotelingAnalysis') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'booking-analysis');
            p[i].pages.splice(index, 1);
            subCount++;
          }

          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'realTimeDashboard') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'real-time-dashboard-v2');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'buildingOccupancyDashboard') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'building-occupancy-dashboard');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'buildingStackPlan') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'building-stack-plan');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'hotelingHeatMap') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'booking-heat-map');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'areaPerformance') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'area-performance');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'temperatureReport') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'temperature-report');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'areaOccupancy') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'area-occupancy');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.REPORTS || accessRoles.REPORTS.findIndex((c: any) => c === 'areaOccupancyFull') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'area-occupancy-full');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          //#region set SCHEDULED_REPORTS access
          if (!accessRoles.SCHEDULED_REPORTS) {
            let j = p[i].pages.findIndex(sub => sub.id === 'scheduled-reports');
            p[i].pages.splice(j, 1);
          } else {
            let j = p[i].pages.findIndex(sub => sub.id === 'scheduled-reports');

            if (!accessRoles.SCHEDULED_REPORTS || accessRoles.SCHEDULED_REPORTS.findIndex((c: any) => c === 'areaUsage') == -1) {
              let index = p[i].pages[j].pages.findIndex(sub => sub.id === 'daily-area-usage');
              p[i].pages[j].pages.splice(index, 1);
            }
            if (!accessRoles.SCHEDULED_REPORTS || accessRoles.SCHEDULED_REPORTS.findIndex((c: any) => c === 'futureBookingReport') == -1) {
              let index = p[i].pages[j].pages.findIndex(sub => sub.id === 'future-booking');
              p[i].pages[j].pages.splice(index, 1);
            }
            if (!accessRoles.SCHEDULED_REPORTS || accessRoles.SCHEDULED_REPORTS.findIndex((c: any) => c === 'dailyBooking') == -1) {
              let index = p[i].pages[j].pages.findIndex(sub => sub.id === 'daily-booking');
              p[i].pages[j].pages.splice(index, 1);
            }
            if (!accessRoles.SCHEDULED_REPORTS || accessRoles.SCHEDULED_REPORTS.findIndex((c: any) => c === 'weeklyBooking') == -1) {
              let index = p[i].pages[j].pages.findIndex(sub => sub.id === 'automated-booking');
              p[i].pages[j].pages.splice(index, 1);
            }
            if (!accessRoles.SCHEDULED_REPORTS || accessRoles.SCHEDULED_REPORTS.findIndex((c: any) => c === 'customReport') == -1) {
              let index = p[i].pages[j].pages.findIndex(sub => sub.id === 'schedule-custom-reports');
              p[i].pages[j].pages.splice(index, 1);
            }
          }
          //#end region set SCHEDULED_REPORTS access

          if (!accessRoles.BOOKING || accessRoles.BOOKING.findIndex(b => b === 'manageUserBooking') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'user-bookings');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.BOOKING || accessRoles.BOOKING.findIndex(b => b === 'bookingReport') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'booking-report');
            p[i].pages.splice(index, 1);
            subCount++;
          }
          if (!accessRoles.BOOKING || accessRoles.BOOKING.findIndex(b => b === 'siteBookingReport') == -1) {
            let index = p[i].pages.findIndex(sub => sub.id === 'booking-report-anonymous');
            p[i].pages.splice(index, 1);
            subCount++;
          }

          let reportIndx = p.findIndex(sub => sub.id === 'reports');
          if (reportIndx > -1 && p[reportIndx].pages?.length == 0) {
            p.splice(reportIndx, 1);
          }

          //#endregion set reports access

          if (!accessRoles.BOOKING || accessRoles.BOOKING.findIndex(b => b === 'bookWorkstation') == -1) {
            let j = p.findIndex(sub => sub.id === 'calendar');
            p.splice(j, 1);
            let k = p.findIndex(sub => sub.id === 'map');
            p.splice(k, 1);
          }

          i = p.findIndex(sub => sub.id === 'monitoring');
          if (accessRoles.MONITORING) {
            if (accessRoles.MONITORING.findIndex((c: any) => c === 'sensorMap') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'sensor-map');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'occupancyStatus') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'sensor-performance');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'downGateways') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'down-gateways');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'downSensors') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'down-sensors');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'gatewayStatus') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'gateway-status');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'sensorStatus') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'sensor-status');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'motionzoneReport') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'motion-zone-report');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'unassignedSensors') == -1) {
              let index = p[i].pages.findIndex(sub => sub.id === 'unassigned-sensors');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'downSensorAreasReport') == -1) {
              const index = p[i].pages.findIndex(sub => sub.id === 'down-sensor-areas');
              p[i].pages.splice(index, 1);
            }

            if (accessRoles.MONITORING.findIndex((c: any) => c === 'motionzoneAnalyzer') == -1) {
              const index = p[i].pages.findIndex(sub => sub.id === 'motion-zone-analyzer');
              p[i].pages.splice(index, 1);
            }

          } else {
            p.splice(i, 1);
          }
        }

        // Remove unnecessary Menu Items
        p.forEach((p1: PageView, i1: number) => {
          p1.pages?.forEach((p2, i2) => {

            p2.pages?.forEach((p3, i3) => {
              if (p3.pages && p3.pages.length == 0) {
                p2.pages.splice(i3, 1);
              }
            });

            if (p2.pages && p2.pages.length == 0) {
              p1.pages.splice(i2, 1);
            }
          });
          if (p1.pages && p1.pages.length == 0) {
            p.splice(i1, 1);
          }
        });

        this._authPages = [...p];
        this.pages = p;
        this.initializing = false;
        this.updateSelection();
      }), 'accessRolesSub');
    }
  }

  private updateSelection(): void {

    if (this.initializing) {
      return;
    }

    const pages = this.pages;
    if (!pages?.length) {
      return;
    }

    const url = this.router.url;

    if (url == this.selection) {
      return;
    }

    let selected_page_index = null;
    let to_page_index = null;
    let selected_child_page_index = null;
    let to_child_page_index = null;

    pages.forEach((p: PageView, pi: number) => {
      if (p.selected) {
        selected_page_index = pi;
      }
      if (p.url === url && !p.pages) {
        to_page_index = pi;
      }
      p.pages?.forEach((childPage: PageView, ci: number) => {
        if (childPage.selected) {
          selected_child_page_index = ci;
          selected_page_index = pi;
        }
        if (childPage.url === url) {
          to_child_page_index = ci;
          to_page_index = pi;
        }
        childPage.pages?.forEach((gp, _gci) => {
          gp.selected = gp.url === url;
        });
      });
    });

    if (selected_page_index !== null && selected_page_index !== undefined) {
      const page = pages[selected_page_index];
      page.selected = false;
      this.selection = null;
    }

    if (to_page_index !== null && to_page_index !== undefined) {
      const page = pages[to_page_index];
      page.selected = true;
      this.selection = page.url;
    }

    if (selected_child_page_index != null && selected_child_page_index != undefined) {
      const arr = pages[selected_page_index].pages;
      if (arr) {
        const page = arr[selected_child_page_index];
        page.selected = false;
        this.selection = null;
      }
    }

    if (to_child_page_index != null && to_child_page_index != undefined) {
      const arr = pages[to_page_index].pages;
      if (arr) {
        const page = arr[to_child_page_index];
        page.selected = true;
        this.selection = page.url;
      }
    }
  }

}
