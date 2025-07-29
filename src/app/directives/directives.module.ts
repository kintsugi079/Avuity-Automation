import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoFocusDirective } from './auto-focus.directive';
import { DelayedHoverDirective } from './delayed-hover.directive';
import { DisableControlDirective } from './disable-control.directive';
import { VarDirective } from './ng-var.directive';
import { NumberInputDirective } from './number-input.directive';
import { ResizeElementDirective } from './resize-element.directives';

@NgModule({
    imports: [
        FormsModule,
        AutoFocusDirective,
        DisableControlDirective,
        DelayedHoverDirective,
        NumberInputDirective,
        VarDirective,
        ResizeElementDirective
    ],
    declarations: [
       
    ],
    exports: [
        AutoFocusDirective,
        DisableControlDirective,
        DelayedHoverDirective,
        NumberInputDirective,
        VarDirective,
        ResizeElementDirective
    ]
})
export class DirectivesModule { }
