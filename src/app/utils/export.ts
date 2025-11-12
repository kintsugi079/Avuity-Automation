import { pick } from 'lodash';
import { utils, WorkBook, WorkSheet, writeFile } from 'xlsx';

export interface SortColumn {
    name: string;
    key: string;
}

export interface ExportColumn {
    name: string; // display text
    key: string; // data picker key
}

export function exportAs(format: string, data: any[], columns: ExportColumn[] | string[], fileName: string): void {
    switch (format) {
        case 'xlsx':
            return exportExcel(data, columns, fileName);
        case 'csv':
        default:
            return exportCsv(data, columns, fileName);
    }
}

export function exportExcel(data: any[], columns: ExportColumn[] | string[], fileName: string): void {
    fileName = fileName || 'excel-list';
    const hasExtraHeaders = typeof columns[0] != 'string';
    let selectiveData: any[];
    if (data?.length) {
        const keys: string[] = hasExtraHeaders ? columns.map((x: any) => x.key) : columns;
        selectiveData = data.map((obj: any) => pick(obj, keys));
    } else {
        selectiveData = ['No Records Found'];
    }
    let workSheet: WorkSheet = utils.json_to_sheet(selectiveData);
    if (hasExtraHeaders) {
        const names: string[] = columns.map((x: any) => x.name);
        workSheet = utils.sheet_add_aoa(workSheet, [names]);
    }
    const workBook: WorkBook = utils.book_new();
    utils.book_append_sheet(workBook, workSheet, 'SheetName');
    const wscols: any[] = [];
    columns.forEach(() => wscols.push({ wch: 20 }));
    workSheet['!cols'] = wscols;
    writeFile(workBook, `${fileName}.xlsx`);
}

export function exportCsv(data: any[], columns: ExportColumn[] | string[], fileName: string): void {
    fileName = fileName || 'csv-file';
    const hasExtraHeaders = typeof columns[0] != 'string';
    let selectiveData: any[];
    if (data?.length) {
        const keys: string[] = hasExtraHeaders ? columns.map((x: any) => x.key) : columns;
        selectiveData = data.map((obj: any) => pick(obj, keys));
    } else {
        selectiveData = ['No Records Found'];
    }
    const names: string[] = hasExtraHeaders ? columns.map((x: any) => x.name) : columns;
    const csv: string = convertToCSV(selectiveData, names); // support Chinese
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    const url: string = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function convertToCSV(array: any[], columns: string[]): string {
    const replacer = (_key: string, value: any) => (value === null || value === undefined ? '' : value); // preserve boolean false and zero
    const keys: string[] = Object.keys(array[0]);
    const csv: string[] = array.map((row: any) =>
        keys.map((x) => JSON.stringify(row[x], replacer)).join(',')
    );
    csv.unshift(columns.join(','));
    return csv.join('\r\n');
}


function startDownload(url: string, file?: string): void {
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

export function download(blob: Blob, file?: string): void {
    const url = window.URL.createObjectURL(blob);
    startDownload(url, file);
}
