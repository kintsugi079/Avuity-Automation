import { HttpEvent, HttpEventType, HttpProgressEvent, HttpResponse } from '@angular/common/http';
import { distinctUntilChanged, Observable, scan } from 'rxjs';
import { jsonStringify } from './json';

function isHttpResponse<T>(event: HttpEvent<T>): event is HttpResponse<T> {
    return event.type === HttpEventType.Response;
}

function isHttpProgressEvent(event: HttpEvent<unknown>): event is HttpProgressEvent {
    return (
        event.type === HttpEventType.DownloadProgress ||
        event.type === HttpEventType.UploadProgress
    );
}

export class Download {

    content: Blob | null;

    progress: number;

    state: 'PENDING' | 'IN_PROGRESS' | 'DONE';

    constructor(source?: any) {
        if (source) {
            this.content = source.content;
            this.progress = source.progress;
            this.state = source.state;
        }
    }
}

export function createJsonFile(data: any, name: string): File {
    const contentType = 'application/json;charset=utf-8';
    const json = jsonStringify(data, false, 2);
    return new File([json], name, { type: contentType });
}

export function saveJson(data: any, file: string): void {
    const name = `${file}.json`;
    const blob = createJsonFile(data, name);
    save(blob, name);
}

export function startDownload(url: string, file?: string): void {
    const a = document.createElement('a');
    document.body.appendChild(a);
    a.setAttribute('style', 'display: none');
    a.href = url;
    if (file) {
        a.download = file;
    } else {
        a.target = 'target_download'; // a.target = '_blank';
    }
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
}

export function save(blob: Blob, file?: string): void {
    const url = window.URL.createObjectURL(blob);
    startDownload(url, file);
}

export function download(saver?: (b: Blob) => void): (source: Observable<HttpEvent<Blob>>) => Observable<Download> {
    return (source: Observable<HttpEvent<Blob>>) =>
        source.pipe(
            scan(
                (download: Download, event): Download => {
                    if (isHttpProgressEvent(event)) {
                        return new Download({
                            progress: event.total
                                ? Math.round((100 * event.loaded) / event.total)
                                : download.progress,
                            state: 'IN_PROGRESS',
                            content: null
                        });
                    }
                    if (isHttpResponse(event)) {
                        if (saver) {
                            saver(event.body);
                        }
                        return new Download({
                            progress: 100,
                            state: 'DONE',
                            content: event.body
                        });
                    }
                    return download;
                },
                new Download({ state: 'PENDING', progress: 0, content: null })
            ),
            distinctUntilChanged((a, b) => a.state === b.state
                && a.progress === b.progress
                && a.content === b.content
            )
        );
}
