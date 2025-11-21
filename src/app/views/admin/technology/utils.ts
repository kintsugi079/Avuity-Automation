import { equalsIgnoreCase, isUndefined, safeValue } from '../../../utils/utils';

export enum ActivityEvent {
    Create = 'created',
    Update = 'updated',
    Delete = 'deleted'
}

export function createTable(jsonData: any, tableId: string, event: ActivityEvent): void {
    const tableContainer = document.getElementById(tableId);
    if (!tableContainer) {
        console.error(`Table container with ID '${tableId}' not found.`);
        return;
    }

    // Ensure jsonData is not null and not empty
    const columns = Object.keys(jsonData || {}); // Get keys from the first object for headers
    if (!columns.length) {
        tableContainer.innerHTML = '<p>No data to display.</p>';
        return;
    }

    const isUpdateEvent = !event || equalsIgnoreCase(event, ActivityEvent.Update);
    const table = document.createElement('table');
    table.className = 'w-1/3 text-sm text-left rtl:text-right';

    for (let i = 0; i < columns.length; i++) {
        const col = columns[i];

        const data = safeValue(jsonData[col]);
        if (!isUpdateEvent && !data) {
            // Skip missing values for create and delete events
            continue;
        }

        const tr = document.createElement('tr');
        tr.className = 'bg-white';

        const th = document.createElement('th');
        th.textContent = colName(col);
        th.className = 'px-6 py-3 whitespace-nowrap border capitalize';
        tr.appendChild(th);

        const td = document.createElement('td');
        td.textContent = !isUndefined(data) ? data : '(not set)'; // Handle missing values
        td.className = 'px-6 py-3 whitespace-nowrap border';
        tr.appendChild(td);

        table.appendChild(tr);
    }

    tableContainer.innerHTML = ''; // Clear previous content
    tableContainer.appendChild(table);
}

function colName(key: string): string {
    if (key.includes('.')) {
        key = key.split('.').pop();
    }
    return key.replaceAll('_', ' ').replace(/([a-z](?=[A-Z]))/g, '$1 ');
}
