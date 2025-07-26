import { NgModule } from '@angular/core';
import { DomSanitizerPipe } from './dom-sanitizer.pipe';

@NgModule({
    imports: [DomSanitizerPipe],
    exports: [DomSanitizerPipe]
})
export class DomSanitizerPipeModule { }
