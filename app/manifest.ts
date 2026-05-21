import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ethio List',
    short_name: 'EthioList',
    description: 'A curated Ethiopian marketplace for homes, land, vehicles, and real estate.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff8e7',
    theme_color: '#073b2d',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
