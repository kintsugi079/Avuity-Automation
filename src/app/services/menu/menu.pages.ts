export interface PageView {
  id: string;
  title: string;
  url: string;
  icon?: string;
  selected: boolean;
  collapsed?: boolean;
  pages?: PageView[];
}

export const appPages: PageView[] = [
  {
    id: 'home',
    title: 'Home',
    url: '/home',
    icon: `
            <svg width="20" height="20" viewBox="0 0 22 22" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M14.0027 0.979372L20.1177 5.49964C21.2909 6.35232 21.989 7.71179 21.9984 9.16205V17.3447C21.9324 19.9769 19.7475 22.0585 17.1152 21.997H4.88517C2.2529 22.0585 0.0679694 19.9769 0.00195312 17.3447V9.17305C0.00866574 7.71649 0.711825 6.35106 1.89365 5.49964L7.99766 0.979372C9.78637 -0.326457 12.214 -0.326457 14.0027 0.979372ZM17.1153 20.3472C18.8366 20.4091 20.2831 19.0659 20.3487 17.3447V9.16199C20.3431 8.23302 19.8882 7.36424 19.1279 6.83036L13.0239 2.31009C11.8184 1.42977 10.1821 1.42977 8.97657 2.31009L2.87255 6.81936C2.11166 7.36268 1.65762 8.23805 1.65175 9.17299V17.3447C1.72326 19.0631 3.16618 20.403 4.88523 20.3472H17.1153Z"/>
                <path d="M15.9493 15.123H6.05094C5.59538 15.123 5.22607 15.4924 5.22607 15.9479C5.22607 16.4035 5.59538 16.7728 6.05094 16.7728H15.9493C16.4049 16.7728 16.7742 16.4035 16.7742 15.9479C16.7742 15.4924 16.4049 15.123 15.9493 15.123Z"/>
            </svg>
            `,
    selected: false
  },
  {
    id: 'calendar',
    title: 'Calendar',
    url: '/calendar',
    icon: `
            <svg width="20" height="20" viewBox="0 0 20 22" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M14.5 7.16016H5.5C5.08579 7.16016 4.75 7.49594 4.75 7.91016C4.75 8.32437 5.08579 8.66016 5.5 8.66016H14.5C14.9142 8.66016 15.25 8.32437 15.25 7.91016C15.25 7.49594 14.9142 7.16016 14.5 7.16016Z"/>
                <path fill-rule="evenodd" clip-rule="evenodd" d="M14.89 2.57H15C17.7614 2.57 20 4.80858 20 7.57V16.57C20 19.3314 17.7614 21.57 15 21.57H5C3.67392 21.57 2.40215 21.0432 1.46447 20.1055C0.526784 19.1679 0 17.8961 0 16.57V7.57C0 4.80858 2.23858 2.57 5 2.57H5.09V2.5V0.75C5.09 0.335786 5.42579 0 5.84 0C6.25421 0 6.59 0.335786 6.59 0.75V2.5V2.57H13.39V2.5V0.75C13.39 0.335786 13.7258 0 14.14 0C14.5542 0 14.89 0.335786 14.89 0.75V2.5V2.57ZM15 20.07C16.933 20.07 18.5 18.503 18.5 16.57V7.57C18.5 5.637 16.933 4.07 15 4.07H5C3.067 4.07 1.5 5.637 1.5 7.57V16.57C1.5 18.503 3.067 20.07 5 20.07H15Z"/>
            </svg>
            `,
    selected: false
  },
  {
    id: 'map',
    title: 'Map Booking',
    url: '/map',
    icon: `
            <svg width="20" height="20" viewBox="0 0 18 22" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
               <path d="M9 21.2421C8.89233 21.2427 8.7856 21.2221 8.68592 21.1814C8.58625 21.1406 8.49559 21.0807 8.41914 21.0048L2.63513 15.2781C1.80006 14.4485 1.13732 13.462 0.685074 12.3752C0.232826 11.2885 0 10.123 0 8.94595C0 7.76886 0.232826 6.6034 0.685074 5.51666C1.13732 4.42992 1.80006 3.44337 2.63513 2.6138C4.33027 0.939124 6.61713 0 9 0C11.3829 0 13.6697 0.939124 15.3649 2.6138C16.1999 3.44337 16.8627 4.42992 17.3149 5.51666C17.7672 6.6034 18 7.76886 18 8.94595C18 10.123 17.7672 11.2885 17.3149 12.3752C16.8627 13.462 16.1999 14.4485 15.3649 15.2781L9.58085 21.0048C9.50441 21.0807 9.41375 21.1406 9.31408 21.1814C9.2144 21.2221 9.10767 21.2427 9 21.2421ZM9 1.60753C7.04739 1.60274 5.17284 2.37375 3.78866 3.75097V3.75097C3.10695 4.42843 2.56594 5.23402 2.19676 6.12137C1.82758 7.00872 1.63752 7.96032 1.63752 8.9214C1.63752 9.88249 1.82758 10.8341 2.19676 11.7214C2.56594 12.6088 3.10695 13.4144 3.78866 14.0918L9 19.2705L14.2113 14.0918C14.8931 13.4144 15.4341 12.6088 15.8032 11.7214C16.1724 10.8341 16.3625 9.88249 16.3625 8.9214C16.3625 7.96032 16.1724 7.00872 15.8032 6.12137C15.4341 5.23402 14.8931 4.42843 14.2113 3.75097C12.8272 2.37375 10.9526 1.60274 9 1.60753V1.60753Z"/>
               <path d="M9.0002 13.0609C8.19117 13.0609 7.40031 12.821 6.72762 12.3716C6.05494 11.9221 5.53065 11.2832 5.22104 10.5358C4.91144 9.78835 4.83043 8.96588 4.98827 8.17239C5.1461 7.37891 5.53569 6.65005 6.10776 6.07797C6.67983 5.5059 7.40869 5.11632 8.20218 4.95848C8.99566 4.80065 9.81813 4.88166 10.5656 5.19126C11.313 5.50086 11.9519 6.02515 12.4014 6.69784C12.8508 7.37052 13.0907 8.16139 13.0907 8.97042C13.0907 10.0553 12.6598 11.0957 11.8926 11.8629C11.1255 12.63 10.0851 13.0609 9.0002 13.0609ZM9.0002 6.5161C8.51478 6.5161 8.04027 6.66004 7.63665 6.92973C7.23304 7.19941 6.91847 7.58272 6.73271 8.03119C6.54694 8.47966 6.49834 8.97314 6.59304 9.44923C6.68774 9.92532 6.92149 10.3626 7.26474 10.7059C7.60798 11.0491 8.0453 11.2829 8.52139 11.3776C8.99748 11.4723 9.49096 11.4237 9.93943 11.2379C10.3879 11.0522 10.7712 10.7376 11.0409 10.334C11.3106 9.93035 11.4545 9.45584 11.4545 8.97042C11.4545 8.31949 11.1959 7.69522 10.7357 7.23495C10.2754 6.77468 9.65113 6.5161 9.0002 6.5161V6.5161Z"/>
            </svg>
            `,
    selected: false
  },
  {
    id: 'people',
    title: 'People',
    url: '/people',
    icon: `
        <svg width="20" height="20" viewBox="0 0 16 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path fill-rule="evenodd" clip-rule="evenodd" d="M15.3635 8.92866L15.4728 9.45657C15.5917 9.90755 15.4947 10.3871 15.2092 10.7594C14.9237 11.1317 14.4807 11.3562 14.0059 11.3693H11.0331C11.0338 12.6077 10.0325 13.6233 8.77034 13.6646H2.302C1.5877 13.653 0.917913 13.3222 0.483221 12.7662C0.0485289 12.2103 -0.103476 11.4902 0.0704579 10.8108L0.234312 10.0457C0.424839 8.99174 1.35097 8.21838 2.44244 8.20182H8.6377C8.91419 7.87779 9.3226 7.69016 9.75346 7.68921H13.881C14.6098 7.712 15.2254 8.22663 15.3635 8.92866ZM13.9902 10.214C14.0854 10.2106 14.1741 10.1657 14.2321 10.0916C14.3341 9.99063 14.3855 9.85063 14.3725 9.70905L14.2633 9.18114C14.2422 9.01012 14.1026 8.87649 13.9278 8.8598H9.80022C9.71043 8.86039 9.62633 8.90304 9.57395 8.97456C9.35021 9.22724 9.02572 9.37237 8.68445 9.37241H2.4892C1.95505 9.38517 1.50747 9.77241 1.42805 10.2905L1.2642 11.0556C1.18417 11.4324 1.27846 11.8246 1.52168 12.1267C1.71168 12.3617 1.99642 12.5041 2.30194 12.5169H8.74688C9.37484 12.4761 9.8574 11.9556 9.83924 11.3387C9.85198 10.7139 10.3723 10.2139 11.0096 10.214H13.9902Z" fill="white"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M8.62195 3.77191C8.62195 5.46211 7.22462 6.83228 5.50092 6.83228C3.77722 6.83228 2.37988 5.46211 2.37988 3.77191V2.57071C2.37988 1.15095 3.55364 0 5.00155 0H6.02369C7.46245 0.0125969 8.62201 1.15986 8.62195 2.57071V3.77191ZM5.00157 1.14764C4.20005 1.14764 3.55029 1.78478 3.55029 2.57072L3.5737 3.77191C3.69822 4.7353 4.53401 5.45752 5.52435 5.45752C6.51469 5.45752 7.35047 4.7353 7.47499 3.77191V2.57072C7.47499 1.78478 6.82523 1.14764 6.02371 1.14764H5.00157Z" fill="white"/>
        <path fill-rule="evenodd" clip-rule="evenodd" d="M14.5365 3.96317C14.5365 5.23081 13.4885 6.25845 12.1958 6.25845C10.903 6.25845 9.85498 5.23081 9.85498 3.96317V3.08331C9.85485 2.03032 10.7163 1.17199 11.79 1.15527H12.5703C13.6562 1.15527 14.5365 2.01848 14.5365 3.08331V3.96317ZM11.8056 2.31823C11.3747 2.31823 11.0254 2.66077 11.0254 3.08332V3.96318C11.0254 4.597 11.5494 5.11082 12.1958 5.11082C12.8422 5.11082 13.3662 4.597 13.3662 3.96318V3.08332C13.3662 2.66077 13.0168 2.31823 12.5859 2.31823H11.8056Z" fill="white"/>
        </svg>
            `,
    selected: false
  },
  {
    id: 'groups',
    title: 'Groups',
    url: '/groups',
    icon: `
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" width="20" height="20" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
            `,
    selected: false
  },
  {
    id: 'reports',
    title: 'Reports',
    url: '/reports',
    icon: `
        <svg width="20" height="20" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g clip-path="url(#clip0_2341_4585)">
        <path d="M14.25 2.25H3.75C2.925 2.25 2.25 2.925 2.25 3.75V14.25C2.25 15.075 2.925 15.75 3.75 15.75H14.25C15.075 15.75 15.75 15.075 15.75 14.25V3.75C15.75 2.925 15.075 2.25 14.25 2.25ZM14.25 14.25H3.75V3.75H14.25V14.25ZM5.25 7.5H6.75V12.75H5.25V7.5ZM8.25 5.25H9.75V12.75H8.25V5.25ZM11.25 9.75H12.75V12.75H11.25V9.75Z" fill="white"/>
        </g>
        <defs>
        <clipPath id="clip0_2341_4585">
        <rect width="18" height="18" fill="white"/>
        </clipPath>
        </defs>
        </svg>
            `,
    selected: false,
    pages: [
      {
        id: 'executive-dashboard',
        title: 'Executive Dashboard',
        url: '/executive-dashboard',
        selected: false
      },
      {
        id: 'heat-map',
        title: 'Heat Map',
        url: '/heat-map',
        selected: false
      },
      {
        id: 'workstation-usage',
        title: 'Workstation Usage',
        url: '/workstation-usage',
        selected: false
      },
      {
        id: 'sensor-dashboard',
        title: 'Sensor Dashboard',
        url: '/sensor-dashboard',
        selected: false
      },
      {
        id: 'location-performance',
        title: 'Location Performance',
        url: '/location-performance',
        selected: false
      },
      {
        id: 'building-stack-plan',
        title: 'Building Stack Plan',
        url: '/building-stack-plan',
        selected: false
      },
      {
        id: 'area-category-analysis',
        title: 'Area Category Analysis',
        url: '/area-category-analysis',
        selected: false
      },
      {
        id: 'area-performance',
        title: 'Area Performance',
        url: '/area-performance',
        selected: false
      },
      {
        id: 'area-occupancy',
        title: 'Area Occupancy In Counts',
        url: '/area-occupancy',
        selected: false
      },
      {
        id: 'area-occupancy-full',
        title: 'Area Occupancy',
        url: '/area-occupancy-full',
        selected: false
      },
      {
        id: 'real-time-dashboard-v2',
        title: 'Real Time Dashboard',
        url: '/real-time-dashboard-v2',
        selected: false
      },
      {
        id: 'building-occupancy-dashboard',
        title: 'Building Occupancy Dashboard',
        url: '/building-occupancy-dashboard',
        selected: false
      },
      {
        id: 'temperature-report',
        title: 'Temperature Report',
        url: '/temperature-report',
        selected: false
      },
      {
        id: 'booking-heat-map',
        title: 'Booking Heat Map',
        url: '/booking-heat-map',
        selected: false
      },
      {
        id: 'booking-dashboard',
        title: 'Booking Dashboard',
        url: '/booking-dashboard',
        selected: false
      },
      {
        id: 'booking-analysis',
        title: 'Booking Analysis',
        url: '/booking-analysis',
        selected: false
      },
      {
        id: 'user-bookings',
        title: 'User Bookings',
        url: '/user-bookings',
        icon: `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>`,
        selected: false
      },
      {
        id: 'booking-report',
        title: 'Booking Report',
        url: '/booking-report',
        icon: `
        <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4">
        <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 01-1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" />
        </svg>

                `,
        selected: false
      },
      {
        id: 'booking-report-anonymous',
        title: 'Booking Report Anonymous',
        url: '/booking-report-anonymous',
        icon: `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4">
        <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 01-1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" />
        </svg>
                `,
        selected: false
      },
      {
        id: 'scheduled-reports',
        title: 'Scheduled Reports',
        url: '/scheduled',
        selected: false,
        pages: [
          {
            id: 'daily-area-usage',
            title: 'Daily Area Usage',
            url: '/daily-area-usage',
            selected: false
          },
          {
            id: 'daily-booking',
            title: 'Daily Booking Reports',
            url: '/daily-booking',
            selected: false
          },
          {
            id: 'future-booking',
            title: 'Future Booking Reports',
            url: '/future-booking',
            selected: false
          },
          {
            id: 'automated-booking',
            title: 'Automated Booking Reports By Site',
            url: '/automated-booking',
            selected: false
          },
          {
            id: 'schedule-custom-reports',
            title: 'Custom Reports',
            url: '/schedule-custom-reports',
            selected: false
          },
        ]
      }
    ]
  },
  {
    id: 'current-occupancy',
    title: 'Current Occupancy',
    url: '/current-occupancy',
    icon: `
      <svg width="16" height="16" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4">
      <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
    </svg>
            `,
    selected: false
  },
  {
    id: 'admin',
    title: 'Admin',
    url: '/admin',
    icon: `
    <svg width="20" height="20" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 23.75C17.8 23.75 16 23.05 14.6 21.65C13.2 20.25 12.5 18.45 12.5 16.25C12.5 14.05 13.2 12.25 14.6 10.85C16 9.45 17.8 8.75 20 8.75C22.2 8.75 24 9.45 25.4 10.85C26.8 12.25 27.5 14.05 27.5 16.25C27.5 18.45 26.8 20.25 25.4 21.65C24 23.05 22.2 23.75 20 23.75ZM4 39.8V35.1C4 33.9333 4.29167 32.8833 4.875 31.95C5.45833 31.0167 6.3 30.3 7.4 29.8C9.8 28.7333 12.025 27.9667 14.075 27.5C16.125 27.0333 18.1 26.8 20 26.8H21.15C20.95 27.2667 20.8 27.725 20.7 28.175C20.6 28.625 20.5167 29.1667 20.45 29.8H20C18.0667 29.8 16.175 30.0083 14.325 30.425C12.475 30.8417 10.5667 31.5333 8.6 32.5C8.06667 32.7667 7.66667 33.1417 7.4 33.625C7.13333 34.1083 7 34.6 7 35.1V36.8H20.45C20.6167 37.4 20.8167 37.9417 21.05 38.425C21.2833 38.9083 21.5667 39.3667 21.9 39.8H4ZM33.35 42L32.85 38.7C32.2833 38.5333 31.7083 38.2917 31.125 37.975C30.5417 37.6583 30.05 37.3 29.65 36.9L26.9 37.5L25.65 35.4L28 33.2C27.9333 32.9 27.9 32.4833 27.9 31.95C27.9 31.4167 27.9333 31 28 30.7L25.65 28.5L26.9 26.4L29.65 27C30.05 26.6 30.5417 26.2417 31.125 25.925C31.7083 25.6083 32.2833 25.3667 32.85 25.2L33.35 21.9H36.05L36.55 25.2C37.1167 25.3667 37.6917 25.6083 38.275 25.925C38.8583 26.2417 39.35 26.6 39.75 27L42.5 26.4L43.75 28.5L41.4 30.7C41.4667 31 41.5 31.4167 41.5 31.95C41.5 32.4833 41.4667 32.9 41.4 33.2L43.75 35.4L42.5 37.5L39.75 36.9C39.35 37.3 38.8583 37.6583 38.275 37.975C37.6917 38.2917 37.1167 38.5333 36.55 38.7L36.05 42H33.35ZM34.7 35.95C35.9 35.95 36.8667 35.5833 37.6 34.85C38.3333 34.1167 38.7 33.15 38.7 31.95C38.7 30.75 38.3333 29.7833 37.6 29.05C36.8667 28.3167 35.9 27.95 34.7 27.95C33.5 27.95 32.5333 28.3167 31.8 29.05C31.0667 29.7833 30.7 30.75 30.7 31.95C30.7 33.15 31.0667 34.1167 31.8 34.85C32.5333 35.5833 33.5 35.95 34.7 35.95ZM20 20.75C21.3 20.75 22.375 20.325 23.225 19.475C24.075 18.625 24.5 17.55 24.5 16.25C24.5 14.95 24.075 13.875 23.225 13.025C22.375 12.175 21.3 11.75 20 11.75C18.7 11.75 17.625 12.175 16.775 13.025C15.925 13.875 15.5 14.95 15.5 16.25C15.5 17.55 15.925 18.625 16.775 19.475C17.625 20.325 18.7 20.75 20 20.75Z" fill="white"/>
    </svg>

            `,
    selected: false,
    pages: [
      {
        id: 'alerts',
        title: 'Alerts',
        url: '/alerts',
        selected: false
      },
      {
        id: 'temperature-alerts',
        title: 'Temperature Alerts',
        url: '/temperature-alerts',
        selected: false
      },
      {
        id: 'system',
        title: 'System',
        url: '/system',
        selected: false,
        pages: [
          {
            id: 'system-params',
            title: 'System Parameters',
            url: '/system-params',
            selected: false
          },
          {
            id: 'notifications',
            title: 'Notifications',
            url: '/notifications',
            selected: false
          },
          {
            id: 'users',
            title: 'Users',
            url: '/users',
            selected: false
          },
          {
            id: 'user-roles',
            title: 'User Roles',
            url: '/user-roles',
            selected: false
          },
          {
            id: 'sso-config',
            title: 'SSO Config',
            url: '/sso-config',
            selected: false
          },
          {
            id: 'booking-restrictions',
            title: 'Booking Restrictions',
            url: '/booking-restrictions',
            selected: false
          },
          {
            id: 'booking-standards',
            title: 'Booking Standards',
            url: 'https://organization.avuity.com/VuSpace/v2/admin/system/booking-standards/index',
            selected: false
          },
          {
            id: 'booking-reminder-email-config',
            title: 'Booking Reminder Emails',
            url: '/booking-reminder-email-config',
            selected: false
          },
          {
            id: 'brand-info',
            title: 'Brand Info',
            url: '/brand-info',
            selected: false
          },
          {
            id: 'webhooks',
            title: 'Webhooks',
            url: '/webhooks',
            selected: false
          },
          {
            id: 'data-mapper',
            title: 'Data Mapper',
            url: 'https://organization.avuity.com/VuSpace/tools/data-mapper',
            selected: false
          }
        ]
      },
      {
        id: 'campus',
        title: 'Campus',
        url: '/campus',
        selected: false,
        pages: [
          {
            id: 'locations',
            title: 'Locations',
            url: '/locations',
            selected: false
          },
          {
            id: 'buildings',
            title: 'Buildings',
            url: '/buildings',
            selected: false
          },
          {
            id: 'floors',
            title: 'Floors',
            url: '/floors',
            selected: false
          },
          {
            id: 'neighborhoods',
            title: 'Neighborhoods',
            url: '/neighborhoods',
            selected: false
          },
          {
            id: 'maps',
            title: 'Maps',
            url: '/maps',
            selected: false
          }
        ]
      },
      {
        id: 'corporate',
        title: 'Corporate',
        url: '/corporate',
        selected: false,
        pages: [
          {
            id: 'business-divisions',
            title: 'Business Divisions',
            url: '/business-divisions',
            selected: false
          },
          {
            id: 'departments',
            title: 'Departments',
            url: '/departments',
            selected: false
          },
          {
            id: 'areas',
            title: 'Areas',
            url: '/areas',
            selected: false
          },
          {
            id: 'area-types',
            title: 'Area Types',
            url: '/area-types',
            selected: false
          },
          {
            id: 'area-categories',
            title: 'Area Categories',
            url: '/area-categories',
            selected: false
          },
          {
            id: 'amenities',
            title: 'Amenities',
            url: '/amenities',
            selected: false
          },
          {
            id: 'area-groups',
            title: 'Area Groups',
            url: '/area-groups',
            selected: false
          },
          {
            id: 'availability-dashboard-configs',
            title: 'Availability Dashboard Configs',
            url: '/availability-dashboard-configs',
            selected: false
          }
        ]
      },
      {
        id: 'vubook',
        title: 'VuBook',
        url: '/vubook',
        selected: false,
        pages: [
          {
            id: 'configure-images',
            title: 'Configure Images',
            url: '/configure-images',
            selected: false
          }
        ]
      },
      {
        id: 'wayfinder',
        title: 'WayFinder',
        url: '/wayfinder',
        selected: false,
        pages: [
          {
            id: 'wayfinder-con',
            title: 'WayFinder',
            url: '/wayfinder',
            selected: false
          },
          {
            id: 'wayfinder-configs',
            title: 'Configurations',
            url: '/wayfinder-configs',
            selected: false
          }
        ]
      },
      {
        id: 'gym-occupancy',
        title: 'Gym',
        url: '/gym',
        selected: false,
        pages: [
          {
            id: 'gym-occupancy-configs',
            title: 'Configurations',
            url: '/gym-occupancy-configs',
            selected: false
          }
        ]
      },
      {
        id: 'technology',
        title: 'Technology',
        url: '/technology',
        selected: false,
        pages: [
          {
            id: 'networks',
            title: 'Networks',
            url: '/networks',
            selected: false
          },
          {
            id: 'gateways',
            title: 'Gateways',
            url: '/gateways',
            selected: false
          },
          {
            id: 'sensors',
            title: 'Sensors',
            url: '/sensors',
            selected: false
          }
        ]
      }
    ]
  },
  {
    id: 'monitoring',
    title: 'Monitoring',
    url: 'https://organization.avuity.com/VuSpace/user/site-booking-report',
    icon: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-4 h-4">
      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
      <path fill-rule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clip-rule="evenodd" />
    </svg>

            `,
    selected: false,
    pages: [
      {
        id: 'sensor-map',
        title: 'Sensor Map',
        url: '/sensor-map',
        selected: false
      },
      {
        id: 'sensor-performance',
        title: 'Sensor Performance',
        url: '/sensor-performance',
        selected: false
      },
      {
        id: 'down-gateways',
        title: 'Down Gateways',
        url: '/down-gateways',
        selected: false
      },
      {
        id: 'down-sensors',
        title: 'Down Sensors',
        url: '/down-sensors',
        selected: false
      },
      {
        id: 'down-sensor-areas',
        title: 'Down Sensor Areas',
        url: '/down-sensor-areas',
        selected: false
      },
      {
        id: 'gateway-status',
        title: 'Gateway Status',
        url: '/gateway-status',
        selected: false
      },
      {
        id: 'sensor-status',
        title: 'Sensor Status',
        url: '/sensor-status',
        selected: false
      },
      {
        id: 'motion-zone-report',
        title: 'Motion Zone Report',
        url: '/motion-zone-report',
        selected: false
      },
      {
        id: 'motion-zone-analyzer',
        title: 'Motion Zone Analyzer',
        url: '/motion-zone-analyzer',
        selected: false
      },
      {
        id: 'unassigned-sensors',
        title: 'Unassigned Sensors',
        url: '/unassigned-sensors',
        selected: false
      }
    ]
  },
  {
    id: 'asset-tracking',
    title: 'Asset Tracking',
    url: 'https://organization.avuity.com/VuSpace/user/site-booking-report',
    icon: `
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
      <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
    </svg>

            `,
    selected: false,
    pages: [
      {
        id: 'assets',
        title: 'Assets',
        url: '/assets',
        selected: false
      },
      {
        id: 'asset-types',
        title: 'Asset Types',
        url: '/asset-types',
        selected: false
      },
      {
        id: 'asset-tracking-sub',
        title: 'Asset Tracking',
        url: 'https://organization.avuity.com/VuSpace/report-asset-tracking/index',
        selected: false
      }
    ]
  }
];

export const commandCenterPages: PageView[] = [
  {
    id: 'client-dashboard',
    title: 'Client Dashboard',
    url: '/admin/client-dashboard',
    icon: `
        <?xml version="1.0" encoding="UTF-8"?>
        <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="20px" height="16px" viewBox="0 0 20 16" version="1.1">
        <g id="surface1">
        <path style=" stroke:none;fill-rule:nonzero;fill:#fff;fill-opacity:1;" d="M 4.285156 10.183594 C 4.285156 9.78125 4.144531 9.4375 3.867188 9.152344 C 3.589844 8.871094 3.25 8.726562 2.855469 8.726562 C 2.460938 8.726562 2.125 8.871094 1.847656 9.152344 C 1.566406 9.4375 1.429688 9.78125 1.429688 10.183594 C 1.429688 10.582031 1.566406 10.925781 1.847656 11.210938 C 2.125 11.492188 2.460938 11.636719 2.855469 11.636719 C 3.25 11.636719 3.589844 11.492188 3.867188 11.210938 C 4.144531 10.925781 4.285156 10.582031 4.285156 10.183594 Z M 6.429688 5.09375 C 6.429688 4.691406 6.289062 4.351562 6.011719 4.066406 C 5.730469 3.78125 5.394531 3.640625 5 3.640625 C 4.605469 3.640625 4.269531 3.78125 3.988281 4.066406 C 3.710938 4.351562 3.570312 4.691406 3.570312 5.09375 C 3.570312 5.496094 3.710938 5.839844 3.988281 6.121094 C 4.269531 6.40625 4.605469 6.546875 5 6.546875 C 5.394531 6.546875 5.730469 6.40625 6.011719 6.121094 C 6.289062 5.835938 6.429688 5.496094 6.429688 5.09375 Z M 11.207031 10.558594 L 12.332031 6.21875 C 12.378906 6.019531 12.347656 5.835938 12.25 5.667969 C 12.148438 5.496094 12.003906 5.386719 11.820312 5.332031 C 11.632812 5.28125 11.453125 5.304688 11.285156 5.40625 C 11.113281 5.507812 11 5.65625 10.949219 5.855469 L 9.820312 10.195312 C 9.375 10.230469 8.976562 10.394531 8.628906 10.6875 C 8.277344 10.980469 8.042969 11.351562 7.925781 11.804688 C 7.773438 12.390625 7.851562 12.941406 8.148438 13.464844 C 8.445312 13.988281 8.878906 14.324219 9.453125 14.476562 C 10.027344 14.625 10.570312 14.550781 11.082031 14.246094 C 11.597656 13.945312 11.925781 13.503906 12.074219 12.917969 C 12.195312 12.464844 12.171875 12.023438 12.007812 11.589844 C 11.84375 11.160156 11.578125 10.8125 11.207031 10.558594 Z M 18.570312 10.183594 C 18.570312 9.78125 18.433594 9.4375 18.152344 9.152344 C 17.875 8.871094 17.539062 8.726562 17.144531 8.726562 C 16.75 8.726562 16.410156 8.871094 16.132812 9.152344 C 15.855469 9.4375 15.714844 9.78125 15.714844 10.183594 C 15.714844 10.582031 15.855469 10.925781 16.132812 11.210938 C 16.410156 11.492188 16.75 11.636719 17.144531 11.636719 C 17.539062 11.636719 17.875 11.492188 18.152344 11.210938 C 18.433594 10.925781 18.570312 10.582031 18.570312 10.183594 Z M 11.429688 2.914062 C 11.429688 2.511719 11.289062 2.167969 11.011719 1.886719 C 10.730469 1.601562 10.394531 1.460938 10 1.460938 C 9.605469 1.460938 9.269531 1.601562 8.988281 1.886719 C 8.710938 2.167969 8.570312 2.511719 8.570312 2.914062 C 8.570312 3.316406 8.710938 3.65625 8.988281 3.941406 C 9.269531 4.226562 9.605469 4.367188 10 4.367188 C 10.394531 4.367188 10.730469 4.226562 11.011719 3.941406 C 11.289062 3.65625 11.429688 3.316406 11.429688 2.914062 Z M 16.429688 5.09375 C 16.429688 4.691406 16.289062 4.351562 16.011719 4.066406 C 15.730469 3.78125 15.394531 3.640625 15 3.640625 C 14.605469 3.640625 14.269531 3.78125 13.988281 4.066406 C 13.710938 4.351562 13.570312 4.691406 13.570312 5.09375 C 13.570312 5.496094 13.710938 5.839844 13.988281 6.121094 C 14.269531 6.40625 14.605469 6.546875 15 6.546875 C 15.394531 6.546875 15.730469 6.40625 16.011719 6.121094 C 16.289062 5.835938 16.429688 5.496094 16.429688 5.09375 Z M 20 10.183594 C 20 12.160156 19.476562 13.988281 18.425781 15.667969 C 18.285156 15.886719 18.085938 15.996094 17.824219 15.996094 L 2.175781 15.996094 C 1.917969 15.996094 1.714844 15.886719 1.574219 15.667969 C 0.523438 13.996094 0 12.164062 0 10.183594 C 0 8.804688 0.265625 7.488281 0.792969 6.230469 C 1.320312 4.972656 2.03125 3.890625 2.925781 2.980469 C 3.816406 2.074219 4.882812 1.347656 6.117188 0.8125 C 7.351562 0.273438 8.644531 0.00390625 10 0.00390625 C 11.355469 0.00390625 12.648438 0.273438 13.882812 0.8125 C 15.117188 1.347656 16.183594 2.074219 17.074219 2.980469 C 17.96875 3.890625 18.679688 4.972656 19.207031 6.230469 C 19.734375 7.488281 20 8.804688 20 10.183594 Z M 20 10.183594 "/>
        </g>
        </svg>
        `,
    selected: false
  },
  {
    id: 'battery-status',
    title: 'Battery Status',
    url: '/admin/battery-status',
    icon: `
        <svg width="20" height="20" viewBox="0 0 22 22" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path style="fill:#fff;" d="M16.248,0H6.087c-0.5,0-0.906,0.406-0.906,0.905v20.524c0,0.5,0.406,0.906,0.906,0.906h10.161
            c0.5,0,0.905-0.406,0.905-0.906V0.905C17.153,0.407,16.748,0,16.248,0z M16.396,21.429c0,0.081-0.066,0.146-0.146,0.146H6.087
            c-0.081,0-0.146-0.065-0.146-0.146V0.905c0-0.08,0.066-0.146,0.146-0.146h10.161c0.08,0,0.146,0.065,0.146,0.146L16.396,21.429
            L16.396,21.429z"/>
          <path style="fill:#fff;" d="M15.399,3.659c0-0.22-0.179-0.399-0.398-0.399H7.298C7.078,3.26,6.9,3.439,6.9,3.659v7.787
            c0,0.016,0.007,0.029,0.009,0.045C6.907,11.508,6.9,11.522,6.9,11.538v7.82c0,0.221,0.18,0.399,0.4,0.399h7.735
            c0.221,0,0.399-0.179,0.399-0.399v-7.82c0-0.058-0.014-0.111-0.035-0.161V3.659z M7.656,3.837h6.986
            c0.199,0,0.361,0.17,0.361,0.381v6.92H7.3c-0.002,0-0.003,0.001-0.005,0.001V4.218C7.295,4.007,7.458,3.837,7.656,3.837z"/>
        </svg>
        `,
    selected: false
  },
  {
    id: 'firmware-management',
    title: 'Firmware Management',
    url: '/admin/firmware-management',
    icon: `
      <?xml version="1.0" encoding="UTF-8"?>
      <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="20px" height="20px" viewBox="0 0 20 20" version="1.1">
      <g id="surface1">
      <path style=" stroke:none;fill-rule:nonzero;fill:#fff;fill-opacity:1;" d="M 19.089844 7.273438 C 19.59375 7.273438 20 6.867188 20 6.363281 C 20 5.863281 19.59375 5.453125 19.089844 5.453125 L 16.96875 5.453125 L 16.96875 3.9375 C 16.96875 3.4375 16.5625 3.03125 16.0625 3.03125 L 14.546875 3.03125 L 14.546875 0.910156 C 14.546875 0.40625 14.136719 0 13.636719 0 C 13.132812 0 12.726562 0.40625 12.726562 0.910156 L 12.726562 3.03125 L 10.910156 3.03125 L 10.910156 0.910156 C 10.910156 0.40625 10.503906 0 10 0 C 9.5 0 9.089844 0.40625 9.089844 0.910156 L 9.089844 3.03125 L 7.273438 3.03125 L 7.273438 0.910156 C 7.273438 0.40625 6.867188 0 6.363281 0 C 5.863281 0 5.453125 0.40625 5.453125 0.910156 L 5.453125 3.03125 L 3.941406 3.03125 C 3.4375 3.03125 3.03125 3.4375 3.03125 3.9375 L 3.03125 5.453125 L 0.910156 5.453125 C 0.40625 5.453125 0 5.863281 0 6.363281 C 0 6.867188 0.40625 7.273438 0.910156 7.273438 L 3.03125 7.273438 L 3.03125 9.089844 L 0.910156 9.089844 C 0.40625 9.089844 0 9.496094 0 10 C 0 10.5 0.40625 10.910156 0.910156 10.910156 L 3.03125 10.910156 L 3.03125 12.726562 L 0.910156 12.726562 C 0.40625 12.726562 0 13.132812 0 13.636719 C 0 14.136719 0.40625 14.546875 0.910156 14.546875 L 3.03125 14.546875 L 3.03125 16.0625 C 3.03125 16.5625 3.4375 16.96875 3.941406 16.96875 L 5.453125 16.96875 L 5.453125 19.089844 C 5.453125 19.59375 5.863281 20 6.363281 20 C 6.867188 20 7.273438 19.59375 7.273438 19.089844 L 7.273438 16.96875 L 9.089844 16.96875 L 9.089844 19.089844 C 9.089844 19.59375 9.5 20 10 20 C 10.503906 20 10.910156 19.59375 10.910156 19.089844 L 10.910156 16.96875 L 12.726562 16.96875 L 12.726562 19.089844 C 12.726562 19.59375 13.132812 20 13.636719 20 C 14.136719 20 14.546875 19.59375 14.546875 19.089844 L 14.546875 16.96875 L 16.0625 16.96875 C 16.5625 16.96875 16.96875 16.5625 16.96875 16.0625 L 16.96875 14.546875 L 19.089844 14.546875 C 19.59375 14.546875 20 14.136719 20 13.636719 C 20 13.132812 19.59375 12.726562 19.089844 12.726562 L 16.96875 12.726562 L 16.96875 10.910156 L 19.089844 10.910156 C 19.59375 10.910156 20 10.5 20 10 C 20 9.496094 19.59375 9.089844 19.089844 9.089844 L 16.96875 9.089844 L 16.96875 7.273438 Z M 13.332031 12.425781 C 13.332031 12.925781 12.925781 13.332031 12.425781 13.332031 L 7.578125 13.332031 C 7.074219 13.332031 6.667969 12.925781 6.667969 12.425781 L 6.667969 7.574219 C 6.667969 7.074219 7.074219 6.667969 7.578125 6.667969 L 12.425781 6.667969 C 12.925781 6.667969 13.332031 7.074219 13.332031 7.574219 Z M 13.332031 12.425781 "/>
      </g>
      </svg>

        `,
    selected: false
  },
  {
    id: 'firmware-deployment',
    title: 'Firmware Deployment',
    url: '/admin/firmware-deployment',
    icon: `
        <?xml version="1.0" encoding="UTF-8"?>
        <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="20px" height="20px" viewBox="0 0 20 20" version="1.1">
        <g id="surface1">
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 8.085938 8.085938 L 11.914062 8.085938 L 11.914062 11.914062 L 8.085938 11.914062 Z M 8.085938 8.085938 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 14.410156 0 L 13.089844 0 L 13.089844 4.066406 L 10.660156 4.066406 L 10.660156 0 L 9.339844 0 L 9.339844 4.066406 L 6.910156 4.066406 L 6.910156 0 L 5.589844 0 L 5.589844 4.066406 L 4.066406 4.066406 L 4.066406 15.933594 L 5.589844 15.933594 L 5.589844 20 L 6.910156 20 L 6.910156 15.933594 L 9.339844 15.933594 L 9.339844 20 L 10.660156 20 L 10.660156 15.933594 L 13.089844 15.933594 L 13.089844 20 L 14.410156 20 L 14.410156 15.933594 L 15.933594 15.933594 L 15.933594 4.066406 L 14.410156 4.066406 Z M 6.765625 13.234375 L 6.765625 6.765625 L 13.234375 6.765625 L 13.234375 13.234375 Z M 6.765625 13.234375 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 15.933594 5.578125 L 20 5.578125 L 20 6.898438 L 15.933594 6.898438 Z M 15.933594 5.578125 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 15.933594 9.328125 L 20 9.328125 L 20 10.648438 L 15.933594 10.648438 Z M 15.933594 9.328125 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 15.933594 13.078125 L 20 13.078125 L 20 14.398438 L 15.933594 14.398438 Z M 15.933594 13.078125 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 0 5.578125 L 4.066406 5.578125 L 4.066406 6.898438 L 0 6.898438 Z M 0 5.578125 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 0 9.328125 L 4.066406 9.328125 L 4.066406 10.648438 L 0 10.648438 Z M 0 9.328125 "/>
        <path style=" stroke:none;fill-rule:nonzero;fill:#FFF;fill-opacity:1;" d="M 0 13.078125 L 4.066406 13.078125 L 4.066406 14.398438 L 0 14.398438 Z M 0 13.078125 "/>
        </g>
        </svg>
        `,
    selected: false
  },
  {
    id: 'network-types',
    title: 'Network Types',
    url: '/admin/network-types',
    icon: `
          <?xml version="1.0" encoding="UTF-8"?>
          <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="20px" height="20px" viewBox="0 0 20 20" version="1.1">
          <g id="surface1">
          <path style=" stroke:none;fill-rule:nonzero;fill:rgb(100%,100%,100%);fill-opacity:1;" d="M 10.003906 0 C 4.476562 0 0 4.476562 0 10.003906 C 0 15.527344 4.476562 20.003906 10.003906 20.003906 C 15.527344 20.003906 20.003906 15.527344 20.003906 10.003906 C 20.003906 4.476562 15.527344 0 10.003906 0 Z M 9.902344 1.882812 C 8.835938 2.3125 7.84375 2.882812 6.953125 3.578125 C 7.0625 3.152344 7.199219 2.734375 7.359375 2.332031 C 8.179688 2.046875 9.035156 1.894531 9.902344 1.882812 Z M 11.632812 2.046875 C 12.117188 2.144531 12.585938 2.289062 13.042969 2.476562 C 12.75 2.726562 12.464844 2.988281 12.191406 3.261719 C 11.253906 4.199219 10.460938 5.25 9.820312 6.382812 C 9.792969 6.378906 9.765625 6.378906 9.738281 6.378906 C 9.203125 6.375 8.765625 6.8125 8.765625 7.351562 C 8.765625 7.597656 8.859375 7.832031 9.027344 8.011719 C 8.714844 8.777344 8.464844 9.566406 8.285156 10.375 C 7.957031 10.265625 7.636719 10.140625 7.328125 10.003906 C 7.105469 9.429688 6.929688 8.832031 6.8125 8.214844 C 7.136719 8.050781 7.339844 7.714844 7.339844 7.351562 C 7.339844 6.910156 7.046875 6.527344 6.621094 6.410156 C 6.621094 6.34375 6.617188 6.277344 6.617188 6.210938 C 6.617188 5.683594 6.65625 5.164062 6.734375 4.65625 C 8.109375 3.421875 9.78125 2.511719 11.632812 2.046875 Z M 6.5 2.679688 C 6.324219 3.210938 6.183594 3.757812 6.085938 4.316406 C 5.148438 5.195312 4.351562 6.222656 3.726562 7.355469 C 3.402344 6.988281 3.105469 6.597656 2.835938 6.1875 C 3.652344 4.65625 4.9375 3.429688 6.5 2.679688 Z M 13.742188 2.800781 C 16.015625 3.976562 17.597656 6.160156 18.015625 8.683594 C 17.726562 8.910156 17.421875 9.121094 17.109375 9.316406 C 16.933594 9.164062 16.710938 9.082031 16.480469 9.082031 C 15.941406 9.082031 15.507812 9.519531 15.507812 10.054688 C 15.507812 10.082031 15.507812 10.109375 15.511719 10.136719 C 14.296875 10.628906 12.972656 10.902344 11.578125 10.902344 C 10.671875 10.902344 9.789062 10.785156 8.949219 10.570312 C 9.117188 9.800781 9.351562 9.046875 9.648438 8.320312 C 9.679688 8.320312 9.707031 8.324219 9.738281 8.324219 C 10.277344 8.324219 10.710938 7.886719 10.710938 7.351562 C 10.710938 7.101562 10.617188 6.859375 10.445312 6.679688 C 11.050781 5.617188 11.800781 4.632812 12.679688 3.75 C 13.015625 3.414062 13.375 3.097656 13.742188 2.800781 Z M 13.863281 3.925781 C 13.53125 3.925781 13.238281 3.980469 12.984375 4.085938 C 12.730469 4.1875 12.53125 4.34375 12.386719 4.550781 C 12.238281 4.761719 12.15625 4.984375 12.132812 5.21875 C 12.113281 5.453125 12.105469 5.914062 12.105469 6.609375 L 12.105469 7.414062 C 12.105469 8.058594 12.117188 8.492188 12.136719 8.714844 C 12.160156 8.9375 12.242188 9.152344 12.375 9.355469 C 12.511719 9.554688 12.707031 9.710938 12.953125 9.820312 C 13.203125 9.925781 13.523438 9.980469 13.914062 9.980469 C 14.230469 9.980469 14.503906 9.933594 14.742188 9.839844 C 14.976562 9.746094 15.164062 9.617188 15.296875 9.449219 C 15.433594 9.277344 15.519531 9.09375 15.550781 8.894531 C 15.582031 8.695312 15.597656 8.390625 15.597656 7.984375 L 15.597656 7.519531 C 15.597656 7.175781 15.570312 6.902344 15.515625 6.703125 C 15.460938 6.5 15.328125 6.328125 15.125 6.183594 C 14.921875 6.039062 14.6875 5.96875 14.417969 5.96875 C 14.207031 5.96875 14.03125 6.007812 13.886719 6.085938 C 13.742188 6.164062 13.632812 6.277344 13.558594 6.433594 L 13.558594 5.507812 C 13.558594 5.289062 13.5625 5.144531 13.570312 5.070312 C 13.578125 5 13.605469 4.941406 13.652344 4.894531 C 13.699219 4.847656 13.761719 4.824219 13.835938 4.824219 C 13.925781 4.824219 13.996094 4.851562 14.046875 4.898438 C 14.097656 4.945312 14.128906 5.007812 14.132812 5.078125 C 14.140625 5.148438 14.144531 5.316406 14.144531 5.589844 L 15.597656 5.589844 C 15.597656 5.222656 15.539062 4.921875 15.429688 4.683594 C 15.316406 4.441406 15.128906 4.257812 14.867188 4.125 C 14.605469 3.992188 14.269531 3.925781 13.863281 3.925781 Z M 5.953125 5.429688 C 5.9375 5.6875 5.925781 5.945312 5.925781 6.210938 C 5.925781 6.300781 5.929688 6.390625 5.929688 6.480469 C 5.601562 6.648438 5.394531 6.984375 5.394531 7.351562 C 5.394531 7.792969 5.695312 8.179688 6.121094 8.289062 C 6.203125 8.722656 6.308594 9.144531 6.4375 9.554688 C 5.628906 9.097656 4.882812 8.535156 4.222656 7.882812 C 4.695312 6.988281 5.277344 6.164062 5.953125 5.429688 Z M 13.59375 6.675781 L 14.511719 6.675781 L 14.511719 8.492188 L 14.707031 8.492188 L 14.707031 8.964844 L 14.511719 8.964844 L 14.511719 9.453125 L 13.816406 9.453125 L 13.816406 8.964844 L 12.996094 8.964844 L 12.996094 8.492188 Z M 2.496094 6.90625 C 2.769531 7.292969 3.070312 7.664062 3.390625 8.007812 C 2.769531 9.316406 2.371094 10.75 2.25 12.261719 C 2.230469 12.246094 2.210938 12.230469 2.1875 12.214844 C 1.984375 11.496094 1.878906 10.75 1.878906 10.003906 C 1.878906 8.941406 2.089844 7.890625 2.496094 6.90625 Z M 13.816406 7.308594 L 13.511719 8.492188 L 13.816406 8.492188 Z M 3.90625 8.535156 C 4.753906 9.335938 5.726562 10.007812 6.789062 10.511719 C 7.105469 11.265625 7.5 11.976562 7.964844 12.636719 C 7.949219 12.933594 7.9375 13.230469 7.9375 13.527344 C 7.9375 13.886719 7.953125 14.242188 7.976562 14.597656 C 7.453125 14.523438 6.9375 14.421875 6.4375 14.285156 C 6.402344 13.773438 5.980469 13.378906 5.464844 13.378906 C 5.191406 13.378906 4.929688 13.496094 4.746094 13.699219 C 4.105469 13.421875 3.496094 13.097656 2.914062 12.722656 C 2.984375 11.234375 3.332031 9.820312 3.90625 8.535156 Z M 18.105469 9.476562 C 18.117188 9.652344 18.125 9.828125 18.125 10.003906 C 18.125 10.539062 18.070312 11.074219 17.964844 11.601562 C 17.011719 12.4375 15.929688 13.132812 14.753906 13.652344 C 14.570312 13.441406 14.304688 13.320312 14.023438 13.320312 C 13.5 13.320312 13.066406 13.738281 13.050781 14.261719 C 12.359375 14.453125 11.640625 14.585938 10.902344 14.65625 C 10.054688 14.035156 9.300781 13.285156 8.671875 12.441406 C 8.703125 12.039062 8.753906 11.640625 8.820312 11.25 C 9.703125 11.472656 10.628906 11.59375 11.578125 11.59375 C 13.078125 11.59375 14.503906 11.296875 15.808594 10.757812 C 15.988281 10.933594 16.230469 11.027344 16.480469 11.027344 C 17.015625 11.027344 17.453125 10.59375 17.453125 10.054688 C 17.453125 10.011719 17.449219 9.964844 17.441406 9.921875 C 17.667969 9.78125 17.890625 9.632812 18.105469 9.476562 Z M 7.730469 10.910156 C 7.871094 10.960938 8.007812 11.007812 8.152344 11.054688 C 8.121094 11.214844 8.097656 11.378906 8.074219 11.539062 C 7.953125 11.335938 7.839844 11.125 7.730469 10.910156 Z M 17.832031 12.132812 C 17.808594 12.222656 17.785156 12.3125 17.761719 12.402344 C 17.785156 12.3125 17.808594 12.222656 17.832031 12.132812 Z M 17.632812 12.761719 C 17.101562 14.226562 16.164062 15.503906 14.929688 16.453125 C 13.808594 16.21875 12.75 15.804688 11.792969 15.242188 C 12.296875 15.160156 12.792969 15.050781 13.277344 14.914062 C 13.460938 15.136719 13.734375 15.265625 14.023438 15.265625 C 14.558594 15.265625 14.992188 14.835938 14.996094 14.300781 C 15.9375 13.886719 16.820312 13.371094 17.632812 12.761719 Z M 8.628906 13.488281 C 9.007812 13.925781 9.421875 14.335938 9.867188 14.714844 C 9.8125 14.714844 9.753906 14.714844 9.699219 14.714844 C 9.355469 14.714844 9.015625 14.699219 8.675781 14.671875 C 8.644531 14.292969 8.628906 13.910156 8.628906 13.527344 C 8.628906 13.511719 8.628906 13.5 8.628906 13.488281 Z M 2.90625 13.527344 C 3.414062 13.832031 3.945312 14.105469 4.496094 14.339844 C 4.492188 14.34375 4.492188 14.347656 4.492188 14.351562 C 4.492188 14.890625 4.929688 15.324219 5.464844 15.324219 C 5.769531 15.324219 6.050781 15.183594 6.234375 14.945312 C 6.824219 15.105469 7.429688 15.226562 8.046875 15.304688 C 8.160156 16.222656 8.363281 17.128906 8.648438 18.003906 C 6.230469 17.589844 4.128906 16.109375 2.925781 13.972656 C 2.917969 13.824219 2.910156 13.675781 2.90625 13.527344 Z M 10.714844 15.367188 C 11.75 16.089844 12.910156 16.632812 14.160156 16.96875 C 12.902344 17.722656 11.464844 18.121094 10.003906 18.125 C 9.804688 18.121094 9.605469 18.113281 9.40625 18.09375 C 9.097656 17.214844 8.878906 16.304688 8.753906 15.371094 C 9.066406 15.394531 9.382812 15.40625 9.699219 15.40625 C 10.042969 15.40625 10.378906 15.394531 10.714844 15.367188 Z M 10.714844 15.367188 "/>
          </g>
          </svg>
        `,
    selected: false
  },
  {
    id: 'battery-types',
    title: 'Battery Types',
    url: '/admin/battery-types',
    icon: `
          <?xml version="1.0" encoding="UTF-8"?>
          <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="20px" height="20px" viewBox="0 0 20 20" version="1.1">
          <g id="surface1">
          <path style=" stroke:none;fill-rule:nonzero;fill:rgb(100%,100%,100%);fill-opacity:1;" d="M 15.484375 2.496094 L 13.578125 2.070312 L 13.828125 0.953125 L 10.476562 0.199219 L 10.222656 1.320312 L 8.378906 0.90625 C 7.492188 0.710938 6.648438 1.148438 6.480469 1.890625 L 3.222656 16.464844 C 3.054688 17.207031 3.632812 17.964844 4.519531 18.164062 L 11.621094 19.753906 C 12.503906 19.949219 13.351562 19.511719 13.515625 18.769531 L 16.777344 4.195312 C 16.945312 3.453125 16.363281 2.695312 15.484375 2.496094 Z M 12.550781 18.152344 C 12.464844 18.550781 12.019531 18.785156 11.5625 18.683594 L 5.011719 17.21875 C 4.554688 17.117188 4.253906 16.710938 4.34375 16.316406 L 7.425781 2.542969 C 7.511719 2.148438 7.957031 1.910156 8.414062 2.011719 L 14.964844 3.476562 C 15.421875 3.578125 15.722656 3.984375 15.632812 4.378906 Z M 12.550781 18.152344 "/>
          <path style=" stroke:none;fill-rule:nonzero;fill:rgb(100%,100%,100%);fill-opacity:1;" d="M 13.167969 4.40625 L 6.621094 12.246094 L 9.210938 11.289062 L 6.886719 16.320312 L 13.464844 8.320312 L 10.71875 9.300781 Z M 13.167969 4.40625 "/>
          </g>
          </svg>
        `,
    selected: false
  }
];
