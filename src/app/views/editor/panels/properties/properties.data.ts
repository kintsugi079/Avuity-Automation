
export const placeholders: { [key: string]: string } = {
    size: 'Ex. 90px or 100%',
    gap: 'Ex. 16px or 2%',
    canvasHeight: 'Ex. 300px',
    pageUrl: 'Enter Page URL'
};

export const tooltips: { [key: string]: string } = {
    size: 'Enter input in px or % unit \nex. 90px or 100%',
    gap: 'Enter input in px or % unit \nex. 16px or 2%',
    canvasHeight: 'Enter input in px unit ex. 300px. \nDefault canvas height 250px',
    pageUrl: 'Enter valid route name of the report page, this \nroute name is the relative URL of the page.',
    visible: 'Filter\'s selection will show when checked. It won\'t show when \nunchecked. Display location depends on \'Primary\' option.',
    primary: 'Filter\'s selection will show as info text in subtitle when \nchecked. Otherwise it will show as tooltip on hover over \ninfo icon when unchecked.',
    required: 'Filter\'s selection is required when checked. Otherwise it will \nbe optional when unchecked.',
};

export const legends: { [key: string]: string } = {
    location: 'Location',
    building: 'Building',
    floor: 'Floor',
    dateRange: 'Date Range',
    timeRange: 'Time Range',
    weekdays: 'Weekdays',
    areaCategory: 'Area Category',
    areaType: 'Area Type'
};
