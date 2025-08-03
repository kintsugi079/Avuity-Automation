import { Directive } from '@angular/core';

@Directive({
  standalone: false,
  selector: 'skeleton',
  host: {
    'class': 'flex flex-col w-full h-full bg-gray-50 p-2.5 rounded border'
  }
})
export class SkeletonComponent {

  constructor() { }

}
