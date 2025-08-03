import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'highlight'
})
export class HighlightPipe implements PipeTransform {

    transform(text: string, search: string): string {
        if (!text || !search) {
            return text;
        }
        const pattern = String(search)
            .replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&")
            .split(' ')
            .filter(t => t.length > 0)
            .join('|');
        const regex = new RegExp(pattern, 'gi');
        return String(text).replace(regex, match => `<span style="color: #2dd36f; font-weight: 600;">${match}</span>`);
    }

}
