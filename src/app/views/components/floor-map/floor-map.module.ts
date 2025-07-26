import { CommonModule } from '@angular/common';
import { Injectable, NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FloorMapComponent } from './floor-map.component';

@NgModule({
    imports: [
        CommonModule,
        IonicModule
    ],
    declarations: [FloorMapComponent],
    exports: [FloorMapComponent]
})

export class FloorMapModule { }
