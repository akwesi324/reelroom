import type { ReactNode } from 'react';

export type IconName = 'search' | 'play' | 'pause' | 'people' | 'save' | 'saved' | 'sound' | 'mute' | 'full' | 'shuffle' | 'share' | 'check'
  | 'star' | 'starOn' | 'calendar' | 'download' | 'upload' | 'menu' | 'close' | 'external';

const paths: Record<IconName, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  play: <path d="M7 4.500v15l12-7.500Z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="4" />,
  people: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.600 3.500 5.500" /></>,
  save: <path d="M6 3h12v18l-6-4.500L6 21Z" />,
  saved: <path d="M6 3h12v18l-6-4.500L6 21Z" fill="currentColor" />,
  sound: <path d="M4 9v6h4l5 4V5L8 9ZM16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" />,
  mute: <path d="M4 9v6h4l5 4V5L8 9ZM17 9.500l5 5M22 9.500l-5 5" />,
  full: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  shuffle: <path d="M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c1.800 0 3-1.300 4-3M14 10c1-1.700 2.200-3 3.500-3H21M18 4l3 3-3 3M18 14l3 3-3 3" />,
  share: <><circle cx="6" cy="12" r="2.500" /><circle cx="18" cy="5.500" r="2.500" /><circle cx="18" cy="18.500" r="2.500" /><path d="m8.200 10.800 7.600-4.100M8.200 13.200l7.600 4.100" /></>,
  check: <path d="m4.500 12.500 5 5 10-11" />,
  star: <path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800L3.500 9.700l5.900-.8Z" />,
  starOn: <path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800l-5.200 2.800 1-5.800L3.500 9.700l5.900-.8Z" fill="currentColor" />,
  calendar: <><rect x="3.500" y="5" width="17" height="15" rx="2" /><path d="M3.500 10h17M8 3v4M16 3v4" /></>,
  download: <path d="M12 4v11m0 0-4.500-4.500M12 15l4.500-4.500M5 19.500h14" />,
  upload: <path d="M12 16V5m0 0L7.500 9.500M12 5l4.500 4.500M5 19.500h14" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
};

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}
