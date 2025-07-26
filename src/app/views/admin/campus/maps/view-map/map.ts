import { Collection } from 'ol';
import Transform from 'ol-ext/interaction/Transform';
import RotateFeatureInteraction from 'ol-rotate-feature';
import * as control from 'ol/control';
import * as condition from 'ol/events/condition';
import { getCenter } from 'ol/extent';
import Feature, { FeatureLike } from 'ol/Feature';
import * as format from 'ol/format';
import * as geom from 'ol/geom';
import { Type } from 'ol/geom/Geometry';
import * as interaction from 'ol/interaction';
import { createBox, DrawEvent, GeometryFunction } from 'ol/interaction/Draw';
import Select, { SelectEvent } from 'ol/interaction/Select';
import ImageLayer from 'ol/layer/Image';
import Vector from 'ol/layer/Vector';
import Map from 'ol/Map';
import Projection from 'ol/proj/Projection';
import { Vector as VectorSource } from 'ol/source';
import Static from 'ol/source/ImageStatic';
import { Circle, Fill, Icon, Stroke, Style, Text } from 'ol/style';
import View from 'ol/View';
import { stopEvent } from '../../../../../utils/utils';
import { Layer, LayerContext, LayerData, LayerGeom, MapVM } from './map.model';

const LayerFn: any = {};

const UNDEFINED_SENSOR = 'UNDEFINED_SENSOR';

const NumberPattern: RegExp = /\d+(\.\d+)*/g;

LayerFn.default = (layer: Layer) => {
    console.warn(`This layer type (${layer.layerType}) didn't converted yet. Please contact administrator for more details.`, layer);
};

LayerFn.circle = (layer: LayerData) => {
    const feature = new Feature();
    const latLng = layer.layerLatLng || '';
    const bounds = layer.layerBounds || '';
    const coordinates = [...latLng.matchAll(NumberPattern)];
    const radius = [...bounds.matchAll(NumberPattern)];
    const geoJson = layer.geometry || {};
    if (geoJson.geometry) {
        feature.setGeometry(new geom.Circle(geoJson.geometry.center.map(Number), Number(geoJson.geometry.radius)));
    } else {
        const x = coordinates[1][0];
        const y = coordinates[0][0];
        feature.setGeometry(new geom.Circle([parseFloat(x), parseFloat(y)], parseFloat(radius[0][0])),);
    }
    return feature;
};

LayerFn.rectangle = (layer: LayerData) => {
    const feature = new Feature();
    const latLng = layer.layerLatLng || '';
    const bounds = layer.layerBounds || '';
    const coordinates1 = [...latLng.matchAll(NumberPattern)];
    const coordinates2 = [...bounds.matchAll(NumberPattern)];
    const geoJson = layer.geometry || {};
    if (geoJson.geometry) {
        feature.setGeometry(new geom.Polygon([geoJson.geometry.coordinates[0].map(v => v.map(Number))]));
    } else {
        const x1 = parseFloat(coordinates1[1][0]);
        const y1 = parseFloat(coordinates1[0][0]);

        const x3 = parseFloat(coordinates2[1][0]);
        const y3 = parseFloat(coordinates2[0][0]);

        const [x2, y2] = [x3, y1];

        const [x4, y4] = [x1, y3];
        feature.setGeometry(new geom.Polygon([
            [
                [x1, y1],
                [x2, y2],
                [x3, y3],
                [x4, y4],
            ]
        ]));
    }
    return feature;
};

LayerFn.polygon = (layer: LayerData) => {
    const feature = new Feature();
    const latLng = layer.layerLatLng || '';
    const matches = [...latLng.matchAll(NumberPattern)].map(i => parseFloat(i[0]));
    const geoJson = layer.geometry || {};
    let coordinates = [];
    if (geoJson.geometry) {
        coordinates = geoJson.geometry.coordinates[0].map(v => v.map(Number));
    } else {
        const len = matches.length;
        for (let i = 1; i < len; i += 2) {
            coordinates.push([matches[i], matches[i - 1]]);
        }
    }
    feature.setGeometry(new geom.Polygon([
        coordinates
    ]));
    return feature;
};

LayerFn.marker = (layer: LayerData) => {
    const feature = new Feature();
    const latLng = layer.layerLatLng || '';
    const coordinates = [...latLng.matchAll(NumberPattern)];
    const geoJson = layer.geometry || {};
    if (geoJson.geometry) {
        feature.setGeometry(new geom.Point(geoJson.geometry.coordinates.map(Number)));
    } else {
        const x = parseFloat(coordinates[1][0]);
        const y = parseFloat(coordinates[0][0]);
        feature.setGeometry(new geom.Point(
            [x, y]
        ));
    }
    const style = getMarkerStyle(layer);
    feature.setStyle(style);
    return feature;
};

const getTextStyle = (feature: FeatureLike) => {
    const layer: LayerData = feature.get('layer') || {};
    return new Text({
        text: layer.layerName || layer.areaName,
        font: 'bold 12px "Open Sans", "Arial Unicode MS", "sans-serif"',
        fill: new Fill({ color: 'black' })
    });
};

// Style to be added on selected layer
const STYLE_SELECTED: Style = new Style({
    fill: new Fill({ color: '#5fba6a38' }),
    stroke: new Stroke({
        color: 'red',
        width: 3
    })
});

const MARKER_FEATURE: Style = new Style({
    image: new Icon({
        src: '../assets/icons/png/marker.png',
        scale: 0.8,
        anchor: [0.5, 1]
    })
});

const INACTIVE_MARKER_FEATURE: Style = new Style({
    image: new Icon({
        src: '../assets/icons/png/marker-inactive.png',
        scale: 0.8,
        anchor: [0.5, 1]
    })
});

const EDIT_FEATURE_STYLE: Style = new Style({
    fill: new Fill({
        color: 'rgba(255, 0, 0, 0.2)'
    }),
    stroke: new Stroke({
        color: 'red',
        width: 2
    }),
    image: new Circle({
        radius: 7,
        fill: new Fill({
            color: 'rgba(255, 0, 0, 0.2)'
        })
    })
});

export function getDefaultStyle(feature: FeatureLike): Style {
    const fill = new Fill({ color: 'rgba(51, 136, 255, 0.2)' });
    const stroke = new Stroke({ color: '#3388ff', width: 2 });
    const image = new Circle({
        radius: 7,
        fill: new Fill({ color: '#3388ff' })
    });
    const text = getTextStyle(feature);
    return new Style({ fill, stroke, image, text });
}

function getMarkerStyle(layer: LayerData): Style {
    if (layer.SensorId && !layer.sensorAreaId) {
        if (!layer.motionZoneName || !layer.motionZoneSensorArea) {
            return INACTIVE_MARKER_FEATURE;
        }
    }
    return MARKER_FEATURE;
}

function createVectorSource(layers: Layer[]): VectorSource {
    const source = new VectorSource({
        format: new format.GeoJSON()
    });
    const len = layers.length;
    for (let i = 0; i < len; i++) {
        const layer = layers[i];
        const type = layer.layerType;
        const func = LayerFn[type] || LayerFn['default'];
        const feature: Feature = func(layer);
        feature.set('id', layer.LayerId);
        feature.set('layer', layer);
        source.addFeature(feature);
    }
    return source;
}

export function ignoreClick(event: any): boolean {
    if (!event || event.shiftKey || event.originalEvent?.shiftKey) {
        return true;
    }
    const map = event.map || {};
    return map['drawing'];
}

export function allowClick(feature: FeatureLike): boolean {
    if (!feature || !feature.get('layer') || feature.get('hide')) {
        return false;
    }
    if (isPoint(feature)) {
        return true;
    }
    const interactions = feature.get('interactions') || [];
    if (interactions[0] && !(interactions[0] instanceof interaction.Modify)) {
        return false;
    }
    return true;
}

function isPoint(feature: FeatureLike): boolean {
    return feature.getGeometry().getType() == 'Point';
}

function isDisposed(map: any): boolean {
    return map?.disposed;
}

export function getContext(feature: FeatureLike): LayerContext | undefined {
    if (!feature) return undefined;
    const data: LayerData = feature.get('layer');
    if (!data) return undefined;
    const areaId = data.AreaId;
    const sensorId = data.SensorId;
    const gatewayId = data.GatewayId;
    const isUndefinedSensor = data.layerName == UNDEFINED_SENSOR;
    const ctx = sensorId ? LayerContext.Sensor : gatewayId ? LayerContext.Gateway
        : isUndefinedSensor ? LayerContext.Undefined_Sensor
            : areaId ? LayerContext.Area : undefined;
    return ctx;
}

function findVectorLayer(map: Map): any {
    return map.getLayers().getArray().find(x => x instanceof Vector);
}

function getVectorSource(map: Map): VectorSource {
    return findVectorLayer(map).getSource();
}

function getFeatures(map: Map): Feature[] {
    if (!map) return [];
    return getVectorSource(map).getFeatures() || [];
}

function getNewFeatures(map: Map): Feature[] {
    return getFeatures(map).filter(x => new FeatureWrapper(x).isNewLayer);
}

export function getUnsavedFeatures(map: Map): Feature[] {
    return getFeatures(map).filter(x => new FeatureWrapper(x).canSave);
}

function getLayers(map: Map): Layer[] {
    if (!map) return [];
    return getFeatures(map).map(x => x.get('layer'));
}

export function countMarkers(map: Map): number {
    const countFn = (x: Layer) => x && (x.layerType == 'marker' && x.layerName != UNDEFINED_SENSOR);
    return getLayers(map).filter(countFn).length;
}

export function findLayerById(map: Map, id: string): Layer | null {
    if (!map || !id) return null;
    return getLayers(map).find(x => x && (x.LayerId == id));
}

export interface ITooltip {
    set message(value: string);
    show(delay?: number): void;
    hide(delay?: number): void;
}

function createElement(shape: string, disabled?: boolean): HTMLElement {
    let classes = 'map-control hover:bg-[#7aabeb]';
    if (disabled) {
        classes = `${classes} !bg-gray-300 !cursor-default`;
    }
    if (shape == 'rectangle') {
        classes = `${classes} !mt-6`;
    }
    const icon = `../assets/icons/svg/${shape}${disabled ? '-grey' : ''}.svg`;
    const img = document.createElement('img');
    img.src = icon;

    const div = document.createElement('div');
    div.className = classes;
    div.appendChild(img);
    return div;
}

class CustomControl extends control.Control {

    private map: Map;

    private type: Type;

    private disabled?: boolean;

    private geometryFn?: GeometryFunction;

    private hideTimer: any;

    tooltip?: ITooltip;

    get isPoint(): boolean {
        return this.type == 'Point';
    }

    get activeElement(): HTMLElement {
        return this.map['activeElement'];
    }

    set activeElement(el: HTMLElement) {
        this.map['activeElement'] = el;
    }

    get isDrawing(): boolean {
        return this.map['drawing'];
    }

    set isDrawing(value: boolean) {
        this.map['drawing'] = value;
    }

    constructor(map: Map, type: Type, shape: string, disabled?: boolean, geometryFn?: GeometryFunction) {
        const element = createElement(shape, disabled);
        super({ element });
        this.map = map;
        this.type = type;
        this.disabled = disabled;
        this.geometryFn = geometryFn;
        this.addClickListener();
    }

    dispose(): void {
        this.clearTimer();
        this.hideTooltip();
        delete this.tooltip;
        super.dispose();
    }

    private clearTimer(): void {
        if (this.hideTimer) {
            clearTimeout(this.hideTimer);
            delete this.hideTimer;
        }
    }

    private showTooltip(event: MouseEvent): void {
        this.clearTimer();
        const style = document.documentElement.style;
        style.setProperty('--map-tooltip-panel-left', `${event.clientX + 10}px`);
        style.setProperty('--map-tooltip-panel-top', `${event.clientY - 32}px`);
        const message: string = this.isPoint ?
            'Manage Sensor / Gateway not allowed'
            : 'Area creation now allowed';
        this.tooltip.message = message;
        this.tooltip.show();
        this.hideTimer = setTimeout(() => {
            clearTimeout(this.hideTimer);
            this.hideTooltip();
        }, 1600);
    }

    private hideTooltip(): void {
        if (this.tooltip) {
            this.tooltip.hide();
        }
    }

    private addClickListener(): void {
        this.element.addEventListener('click', (event: MouseEvent) => {
            this.handleClick(event);
        }, false);
    }

    private handleClick(event: MouseEvent): void {
        stopEvent(event);
        if (this.disabled) {
            this.showTooltip(event);
            return;
        }
        this.setSelection();
        this.removeInteractions();
        const draw = new interaction.Draw({
            source: getVectorSource(this.map),
            type: this.type,
            geometryFunction: this.geometryFn
        });

        draw.on('drawend', (e: DrawEvent) => {
            const feature: Feature = e.feature;
            if (this.isPoint) {
                feature.set('oldStyle', MARKER_FEATURE);
                feature.setStyle(MARKER_FEATURE);
            } else {
                feature.set('oldStyle', getDefaultStyle(feature));
                feature.setStyle(EDIT_FEATURE_STYLE);
            }
            feature.set('layer', { layerType: this.type.toLowerCase() });
            feature.set('status', 'created');
            this.map.removeInteraction(draw);

            if (this.isPoint) {
                Action.enableDragging(this.map, feature);
            }
        });

        this.map.addInteraction(draw);

        draw.on('drawstart', () => {
            this.isDrawing = true;
        });
        const abortFn = () => {
            const to = setTimeout(() => {
                clearTimeout(to);
                if (!this.map) {
                    return;
                }
                this.isDrawing = false;
                this.clearSelection();
            }, 300);
        };
        draw.on('drawabort', abortFn);
        draw.on('drawend', abortFn);
    }

    private setSelection(): void {
        this.clearSelection();
        this.element.className = `${this.element.className} !bg-[#3388ff]`;
        this.activeElement = this.element;
    }

    private clearSelection(): void {
        const element = this.activeElement;
        if (element) {
            const classes: string = element.className;
            element.className = classes.replace('!bg-[#3388ff]', '');
        }
    }

    private removeInteractions(): void {
        const interactions = this.map.getInteractions().getArray().filter(x => x instanceof interaction.Draw);
        for (let i = 0; i < interactions.length; i++) {
            this.map.removeInteraction(interactions[i]);
        }
    }

}

export function drawMap(data: MapVM, layers: Layer[], onComplete?: (resizeFn: any) => void): Map {

    const extent = [0, 0, data.width, data.height];
    const projection = new Projection({ code: 'EPSG:4326', extent, units: 'pixels' });
    const imageLayer = createImage(data, extent, projection);
    const vectorLayer = createVector(layers);

    const drz = new interaction.DragRotateAndZoom()
    const dragRotateAndZoom = interaction.defaults({ doubleClickZoom: false }).extend([drz]);
    const map = new Map({
        target: 'map',
        layers: [imageLayer, vectorLayer],
        interactions: dragRotateAndZoom,
        controls: control.defaults({
            attribution: false,
            zoom: true,
            rotate: false
        }),
        view: new View({
            projection,
            center: getCenter(extent),
            zoom: 1.5,
            maxZoom: 6,
            minZoom: 0.25,
            rotation: 0
        })
    });

    const options = { constrainResolution: false, padding: [20, 50, 20, 50] };
    const resizeFn = () => {
        if (isDisposed(map)) {
            return;
        }
        map.updateSize();
        map.getView().fit(extent, options);
    };

    if (onComplete) {
        if (isDisposed(map)) {
            return;
        }
        onComplete(resizeFn);
    }

    return map;
}

export function addDrawControls(
    map: Map,
    disableArea: boolean,
    disableMarker: boolean,
    tooltip: ITooltip
): void {
    const controls = [
        new CustomControl(map, 'Circle', 'rectangle', disableArea, createBox()),
        new CustomControl(map, 'Polygon', 'polygon', disableArea),
        new CustomControl(map, 'Circle', 'circle', disableArea),
        new CustomControl(map, 'Point', 'marker', disableMarker)
    ];
    for (let i = 0; i < controls.length; i++) {
        const control = controls[i];
        map.addControl(control);
        control.tooltip = tooltip;
    }
}

function createImage(data: MapVM, extent?: number[], projection?: Projection): ImageLayer<Static> {
    extent = extent || [0, 0, data.width, data.height];
    projection = projection || new Projection({ code: 'EPSG:4326', extent, units: 'pixels' });
    return new ImageLayer({
        source: new Static({
            url: data.image,
            projection,
            imageExtent: extent
        })
    });
}

function createVector(layers: Layer[], extras: Feature[] = []): Vector<VectorSource> {
    const source = createVectorSource(layers);
    for (let i = 0; i < extras?.length; i++) {
        source.addFeature(extras[i]);
    }
    return new Vector({ source, style: getDefaultStyle });
}

export function updateVectorLayer(map: Map, layers: Layer[]): void {
    const layer = findVectorLayer(map);
    if (!layer) {
        return;
    }
    const unsavedFeatures = getNewFeatures(map);
    map.removeLayer(layer);
    const vector = createVector(layers, unsavedFeatures);
    map.getLayers().extend([vector]);
}

export function updateImageLayer(map: Map, data: MapVM): void {
    const layer = map.getLayers().getArray()[0];
    if (!layer) {
        return;
    }
    map.removeLayer(layer);
    const image = createImage(data);
    map.getLayers().insertAt(0, image);
}

/* Context menu functions */
export class FeatureWrapper {

    readonly feature: Feature;

    get geomerty(): geom.SimpleGeometry {
        return this.feature.getGeometry() as geom.SimpleGeometry;
    }

    get isPoint(): boolean {
        return this.geomerty.getType() == 'Point';
    }

    get layer(): LayerData {
        return this.feature.get('layer');
    }

    get id(): string {
        return this.layer?.LayerId;
    }

    get status(): string {
        return this.feature.get('status');
    }

    get isCreated(): boolean {
        return this.status == 'created';
    }

    get isCloned(): boolean {
        return this.status == 'cloned';
    }

    get refreshNeeded(): boolean {
        return this.status == 'refresh';
    }

    get isNewLayer(): boolean {
        return this.isCreated || this.isCloned;
    }

    get interactions(): interaction.Interaction[] {
        return this.feature.get('interactions') || [];
    }

    get canSave(): boolean {
        return this.isNewLayer || (this.layer ? !!this.interactions.length : true);
    }

    get canDiscard(): boolean {
        return this.layer ? !!this.interactions.length : false;
    }

    constructor(feature: Feature | FeatureLike) {
        this.feature = feature as Feature;
    }

}

class Action extends FeatureWrapper {

    readonly map: Map; // ol map

    constructor(map: Map, feature: Feature | FeatureLike) {
        super(feature);
        this.map = map;
    }

    protected addInteraction(interaction: any): void {
        const interactions = this.interactions;
        interactions.push(interaction);
        this.feature.set('interactions', interactions);
        this.map.addInteraction(interaction);
    }

    removeInteractions(): void {
        const interactions = this.interactions;
        for (let i = 0; i < interactions.length; i++) {
            this.map.removeInteraction(interactions[i]);
        }
        this.feature.set('interactions', []);
    }

    drag(reset: boolean = true): void {
        if (reset) {
            this.removeInteractions();
        }
        if (this.isPoint) {
            this.feature.setStyle(INACTIVE_MARKER_FEATURE);
        } else {
            this.feature.setStyle(EDIT_FEATURE_STYLE);
        }
        const translate = new interaction.Translate({
            features: new Collection([this.feature])
        });
        this.addInteraction(translate);
    }

    static enableDragging(map: Map, feature: Feature): void {
        const action = new Action(map, feature);
        action.drag(false);
    }

}

export class ContextMenu extends Action {

    readonly ctx: LayerContext; // flow context

    selection: Feature[]; // shift_click selected features 

    menuItems: string[]; // supported menu items

    _context: LayerContext;

    get context(): LayerContext {
        return getContext(this.feature);
    }

    get source(): VectorSource {
        return getVectorSource(this.map);
    }

    get oldStyle(): Style {
        return this.feature.get('oldStyle');
    }

    get baseLayer(): LayerData | undefined {
        const xy = this.geomerty.getCoordinates();
        const px = this.map.getPixelFromCoordinate(xy);
        const features = this.map.getFeaturesAtPixel(px);
        const feature = features?.length ? features.getLastItem() : null;
        return feature && feature.get('layer');
    }

    get isCircle(): boolean {
        return this.geomerty.getType() == 'Circle';
    }

    get defaultStyle(): Style {
        return this.isPoint ? MARKER_FEATURE : getDefaultStyle(this.feature);
    }

    get isSelected(): boolean {
        return this.selection && this.selection.includes(this.feature);
    }

    constructor(map: Map, feature: Feature | FeatureLike) {
        super(map, feature);
        this.updateContext();
        this.ctx = this.isPoint ? LayerContext.Marker : LayerContext.Area;
    }

    private updateContext(): void {
        this._context = this.context;
    }

    private getMenuItems(): string[] {
        let items: string[];
        const isNewLayer = this.isNewLayer;
        if (this.isPoint) {
            items = ['edit', 'drag', 'save', 'discard', 'delete'];
            if (isNewLayer) {
                items.remove('edit');
            }
        } else {
            items = ['edit', 'clone', 'resize', 'rotate', 'save', 'discard'];
            if (this.isCircle) {
                const idx = items.indexOf('resize'); // resize & drag
                if (idx != -1) {
                    items.splice(idx, 1, 'drag');
                }
                items.remove('rotate');
            }

            if (this.isSelected) {
                items.push('deleteAll');
            } else if (isNewLayer) {
                items.push('delete');
            }
        }
        if (isNewLayer) {
            items.remove('discard');
        }
        return items;
    }

    updateMenuItems(selection: Feature[]): void {
        this.selection = selection || [];
        this.menuItems = this.getMenuItems();
    }

    edit(reset: boolean = true): void {
        if (reset) {
            this.removeInteractions();
        }
        this.feature.setStyle(EDIT_FEATURE_STYLE);
        const modify = new interaction.Modify({
            features: new Collection([this.feature])
        });
        this.addInteraction(modify);
        if (this.isCircle) {
            this.drag(false);
        }
    }

    clone(): void {
        const newFeature = this.feature.clone();
        let coordinates = [];
        const geomerty = this.geomerty;
        if (geomerty instanceof geom.Circle) {
            coordinates = geomerty.getCenter();
            newFeature.getGeometry().translate(geomerty.getRadius(), 0);
        } else {
            coordinates = geomerty.getCoordinates()[0];
            coordinates.sort((a: any, b: any) => a[0] - b[0]);
            const [[x1, _y1], [x2, _y2]] = [coordinates[0], coordinates.slice(-1)[0]];
            newFeature.getGeometry().translate(x2 - x1, 0);
        }
        newFeature.setStyle(EDIT_FEATURE_STYLE);
        newFeature.set('layer', { layerType: this.layer?.layerType });
        newFeature.set('status', 'cloned');
        newFeature.set('oldStyle', getDefaultStyle(newFeature));

        this.source.addFeature(newFeature);

        Action.enableDragging(this.map, newFeature);
    }

    rotate(reset: boolean = true): void {
        if (reset) {
            this.removeInteractions();
        }
        this.feature.setStyle(EDIT_FEATURE_STYLE);
        const coordinates = this.geomerty.getCoordinates()[0];
        const sumX = coordinates.reduce((sum: number, curr: number[]) => sum + curr[0], 0);
        const sumY = coordinates.reduce((sum: number, curr: number[]) => sum + curr[1], 0);

        const rotate = new RotateFeatureInteraction({
            features: new Collection([this.feature]),
            anchor: [sumX / coordinates.length, sumY / coordinates.length],
            angle: -90 * Math.PI / 180
        });
        if (this.interactions.findIndex((x: any) => x instanceof RotateFeatureInteraction) == -1) {
            this.addInteraction(rotate);
        }
    }

    resize(reset: boolean = true): void {
        if (reset) {
            this.removeInteractions();
        }
        this.feature.setStyle(EDIT_FEATURE_STYLE);
        const transform = new Transform({
            features: new Collection([this.feature]),
            enableRotatedTransform: false,
            hitTolerance: 2,
            translateFeature: true,
            scale: true,
            rotate: false,
            keepAspectRatio: condition.always,
            translate: false,
            stretch: true
        });
        this.addInteraction(transform);
    }

    delete(): void {
        this.source.removeFeature(this.feature);
    }

    deleteAll(selection: Feature[]): void {
        if (!selection.length) {
            return;
        }
        const source = this.source;
        const len = selection.length;
        for (let i = 0; i < len; i++) {
            const feature = selection[i];
            source.removeFeature(feature);
        }
        selection.clear();
    }

    discard(): void {
        this.restoreStyle();
    }

    onSave(): void {
        this.updateContext();
        this.restoreStyle(false);
    }

    storeStyle(): void {
        if (this.oldStyle) return;
        const style = this.feature.getStyle() || this.defaultStyle;
        this.feature.set('oldStyle', style);
    }

    private restoreStyle(reset: boolean = true): void {
        if (reset) {
            this.removeInteractions();
        }
        if (this.isCreated) {
            this.feature.set('status', 'refresh');
        } else if (!this.refreshNeeded) {
            this.feature.unset('status');
        }
        let style = this.oldStyle;
        if (this.isPoint) {
            style = getMarkerStyle(this.layer);
        } else if (style) {
            const text = getTextStyle(this.feature);
            style.setText(text);
        }
        this.feature.setStyle(style);
    }

    getLayer(mapId?: string): LayerData {
        const layer = this.getLayerGeom(mapId);
        return Object.assign({}, this.layer, layer);
    }

    getLayerGeom(mapId?: string): LayerGeom {
        this.feature.unset('interactions'); // avoids JSON circular error
        const gson = new format.GeoJSON();
        const json = gson.writeFeature(this.feature);
        const geoJson = JSON.parse(json);
        let radius: string;
        let latLng: string;
        delete geoJson.properties;
        const geometry = this.geomerty;
        if (this.isPoint) {
            geoJson.geometry.type = 'marker';
            let coordinates = geoJson.geometry.coordinates.map(Number);
            coordinates = [coordinates[1], coordinates[0]];
            latLng = `LatLng(${coordinates.join(', ')})`
        } else if (geometry instanceof geom.Circle) {
            delete geoJson.geometry.geometries;
            geoJson.geometry.type = 'circle';
            geoJson.geometry.center = geometry.getCenter();
            geoJson.geometry.radius = [geometry.getRadius()];
            const coordinates = [
                [geoJson.geometry.center[1], geoJson.geometry.center[0]].join(', ')
            ];
            radius = geoJson.geometry.radius[0];
            latLng = `LatLng(${coordinates.join('),LatLng(')})`;
        } else {
            const coordinates = geoJson.geometry.coordinates[0].map((x: any) => [x[1], x[0]]);
            latLng = `LatLng(${coordinates.map((x: any) => x.join(', ')).join('),LatLng(')})`;
        }
        const layerType = geoJson.geometry.type.toLowerCase();
        const layer: LayerGeom = {
            MapId: mapId,
            geometry: geoJson,
            layerType: layerType,
            layerBounds: radius || '""',
            layerLatLng: latLng
        };
        return layer;
    }

}

export function selectFeature(selection: Feature[]): Select {
    selection.clear();
    const select = new Select({
        style: STYLE_SELECTED,
        filter: (feature: Feature) => {
            return !isPoint(feature);
        },
        condition: (event: any) => {
            return condition.shiftKeyOnly(event) && condition.click(event);
        }
    });

    select.on('select', (event: SelectEvent) => {
        if (event.selected.length > 0) {
            event.selected.forEach((feature: Feature) => {
                selection.push(feature);
            });
        }

        if (event.deselected.length > 0) {
            event.deselected.forEach((feature: Feature) => {
                selection.remove(feature);
            });
        }
    });
    return select;
}

/* Context menu functions end */

export function showSelection(map: Map, ids: string[]): void {
    const source = getVectorSource(map);
    const showAll = !ids?.length;
    source.forEachFeature((feature: Feature) => {
        const layer = feature.get('layer');
        const id = layer?.LayerId;
        if (!id) {
            return;
        }
        if (showAll || ids.includes(id)) {
            if (!feature.get('hide')) {
                return;
            }
            feature.unset('hide');
            if (layer.layerType == 'marker') {
                const style = getMarkerStyle(layer);
                feature.setStyle(style);
            } else {
                const style = getDefaultStyle(feature)
                feature.setStyle(style);
            }
        } else {
            feature.set('hide', true);
            feature.setStyle(new Style({
                fill: new Fill({
                    color: 'rgba(255, 0, 0, 0)'
                }),
                stroke: new Stroke({
                    color: 'rgba(255, 0, 0, 0)',
                    width: 0
                })
            }));
        }
    });
}
