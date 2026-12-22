import type { MetadataRoute } from 'next';

/** Lets ReelRoom be added to a phone's home screen and open like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ReelRoom', short_name: 'ReelRoom', description: 'Free classic films to watch together, and what is coming next.',
    start_url: '/', display: 'standalone', background_color: '#120c0d', theme_color: '#120c0d',
    icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
  };
}
