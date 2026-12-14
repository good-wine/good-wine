import localFont from 'next/font/local'

export const lexend = localFont({
  src: [
    {
      path: './fonts/lexend-latin.woff2',
      weight: '300 700',
      style: 'normal',
    },
    {
      path: './fonts/lexend-latin-ext.woff2',
      weight: '300 700',
      style: 'normal',
    },
    {
      path: './fonts/lexend-viet.woff2',
      weight: '300 700',
      style: 'normal',
    },
  ],
  variable: '--font-display',
  display: 'swap',
  preload: true,
})

export const atkinson = localFont({
  src: [
    {
      path: './fonts/atkinson-hyperlegible-400-latin.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/atkinson-hyperlegible-400-latin-ext.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/atkinson-hyperlegible-700-latin.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: './fonts/atkinson-hyperlegible-700-latin-ext.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-sans',
  display: 'swap',
  preload: true,
})
