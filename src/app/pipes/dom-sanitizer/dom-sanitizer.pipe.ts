import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'domSanitizer'
})
export class DomSanitizerPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) {
    // Do nothing
  }

  transform(style: any): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(style);
  }

}
