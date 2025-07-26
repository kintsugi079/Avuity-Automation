export interface IPanel {
    name: string;
    config?: any;
    expand?: boolean;
}

export enum ViewPart {
    Panel = 'panel',
    Layout = 'layout'
}

export enum ViewTab {
    Explorer = 'explorer', // default
    Resources = 'resources',
    Properties = 'properties',
    Toolbox = 'toolbox'
}

export enum DockSide {
    Left = 'left',
    Right = 'right' // default
}

export interface PanelExpansion {
    tab: string; // ViewTab
    panel: string; // Last expanded panel key
    view?: string; // View/Widget type
    expanded: boolean;
}
