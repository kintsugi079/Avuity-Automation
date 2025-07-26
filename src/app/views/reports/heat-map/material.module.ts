import {
    FullscreenOverlayContainer,
    OverlayContainer,
    OverlayModule
} from '@angular/cdk/overlay';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

@NgModule({
    providers: [
        {
            provide: OverlayContainer,
            useClass: FullscreenOverlayContainer
        }
    ],
    exports: [
        OverlayModule,
        MatButtonModule,
        MatIconModule,
        MatSelectModule,
        MatSnackBarModule,
        MatTableModule,
        MatTooltipModule
    ]
})
export class MaterialModule { }
