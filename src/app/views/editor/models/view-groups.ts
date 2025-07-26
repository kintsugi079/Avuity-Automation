import { environment as env } from '../../../../environments/environment';
import { Initializer } from '../../../commons/initializer';
import { Orientation } from '../../dashboard/dynamic/models/orientation';
import { IPanel } from './editor';

export interface Ribbon {
    left?: string;
    right?: string;
    color?: string;
}

export class ViewItem extends Initializer {

    type: string;

    name: string;

    value: string;

    icon?: string;

    svgIcon?: boolean;

    iconRotation?: string;

    disabled?: boolean;

    ribbon?: Ribbon;

    orientation?: Orientation; // for linear layout

    multiple?: boolean; // ex. for filters single or multile selection

    visible?: boolean; // if true show filter's value in widget, otherwsie don't show

    primary?: boolean; // if true show as info text otherwise show as info dots

    constructor(source: any) {
        super(source);
    }

}

export class ViewGroup extends Initializer implements IPanel {

    name: string;

    title: string;

    icon: string;

    svgIcon?: boolean;

    iconRotation?: string;

    items: ViewItem[];

    expand?: boolean;

    hidden?: boolean;

    disabled?: boolean;

    constructor(source: any) {
        super(source);

        this.items = (source?.items || []).map((x: any) => new ViewItem(x));
    }

}

export const ViewGroups: any[] = [
    {
        name: 'layouts',
        title: 'Layouts',
        icon: 'contextual_token_add',
        svgIcon: true,
        items: [
            {
                type: 'layout',
                name: 'Linear Layout',
                value: 'linear-layout',
                icon: 'splitscreen_portrait',
                svgIcon: true,
                orientation: 'vertical',
                ribbon: {
                    right: 'Vert',
                    color: 'var(--ion-color-success)'
                }
            },
            {
                type: 'layout',
                name: 'Linear Layout',
                value: 'linear-layout',
                icon: 'splitscreen_landscape',
                svgIcon: true,
                orientation: 'horizontal',
                ribbon: {
                    right: 'Horiz',
                    color: 'var(--ion-color-success)'
                }
            },
            {
                type: 'layout',
                name: 'Grid Layout',
                value: 'grid-layout',
                icon: 'grid_view',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            }
        ]
    },
    {
        name: 'widgets',
        title: 'Widgets',
        icon: 'widgets',
        items: [
            {
                type: 'widget',
                name: 'Location Performance by Building',
                value: 'location-performance',
                icon: 'location_on'
            },
            {
                type: 'widget',
                name: 'Most Booked Floors',
                value: 'most-booked-floors',
                icon: 'bookmark_star',
                svgIcon: true,
                ribbon: {
                    left: 'WIP',
                    color: 'var(--ion-color-success)'
                }
            },
            {
                type: 'widget',
                name: 'Booking Stat',
                value: 'booking-stat',
                icon: 'trending_up',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Workstation Usage',
                value: 'workstation-usage',
                icon: 'bar_chart',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Real Time Stat',
                value: 'real-time-stat',
                icon: 'query_stats',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Collaboration Stat',
                value: 'collaboration-stat',
                icon: 'groups',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Popular Time',
                value: 'popular-time',
                icon: 'timeline',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Temperature Info',
                value: 'temperature-info',
                icon: 'device_thermostat',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Sound Levels',
                value: 'sound-levels',
                icon: 'album',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Heatmap',
                value: 'heat-map',
                icon: 'map',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Menu Favorites',
                value: 'menu-favorites',
                icon: 'favorite',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            },
            {
                type: 'widget',
                name: 'Search Options',
                value: 'search-options',
                icon: 'search',
                disabled: true,
                ribbon: {
                    left: 'TBD'
                }
            }
        ]
    },
    {
        name: 'filters',
        title: 'Filters',
        hidden: true,
        icon: 'manage_search',
        items: [
            {
                type: 'filter',
                name: 'Location',
                value: 'location',
                icon: 'location_on',
                multiple: false,
                primary: true
            },
            {
                type: 'filter',
                name: 'Building',
                value: 'building',
                icon: 'apartment',
                multiple: false
            },
            {
                type: 'filter',
                name: 'Floor',
                value: 'floor',
                icon: 'meeting_room',
                multiple: true
            },
            {
                type: 'filter',
                name: 'Date Range',
                value: 'dateRange',
                icon: 'calendar_month'
            },
            {
                type: 'filter',
                name: 'Time Range',
                value: 'timeRange',
                icon: 'schedule'
            },
            {
                type: 'filter',
                name: 'Weekdays',
                value: 'weekdays',
                icon: 'date_range'
            },
            {
                type: 'filter',
                name: 'Area Category',
                value: 'areaCategory',
                icon: 'menu',
                multiple: true,
                visible: false,
                ribbon: {
                    left: 'WIP'
                }
            },
            {
                type: 'filter',
                name: 'Area Type',
                value: 'areaType',
                icon: 'filter_alt',
                multiple: true,
                visible: false,
                ribbon: {
                    left: 'WIP'
                }
            }
        ]
    }
];
