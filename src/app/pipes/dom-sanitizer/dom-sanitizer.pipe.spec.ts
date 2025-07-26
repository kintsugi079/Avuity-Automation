import { inject } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { DomSanitizerPipe } from './dom-sanitizer.pipe';

describe('DomSanitizerPipe', () => {
  it('create an instance', inject([DomSanitizer], (sanitizer: DomSanitizer) => {
    const pipe = new DomSanitizerPipe(sanitizer);
    expect(pipe).toBeTruthy();
  }));
});
