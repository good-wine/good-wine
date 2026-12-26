/**
 * Geometria del marchio, allineata a `public/logo.svg`.
 * Il viewBox ritagliato elimina i margini vuoti del file sorgente così il
 * marchio resta visivamente allineato alle dimensioni tipografiche accanto.
 */
export const LOGO_VIEWBOX = '48 85 416 342'

export const LOGO_PATHS = {
  primary:
    'M179.1 189.2 64 256.9l115.1 67.6v-29.8l-62.4-37.8 62.4-37.8Zm15 113.4 28.9-16.7.9-112.5h160.8v-29H194.1ZM129 144.4v29h53.6v-29Z',
  accent:
    'm331.1 340.4.9 28.1 52.7-.9-.8-28.1Zm-11.4-52.8-2.6-.8-26.4 16.7v34.2l-1.7 1.8H129.9l-.9 28.1 189.8.9Zm-94.9-41.3v30.8l6.2 3.5 25.4-14.9v-1.8Zm110.7-56.2v29l62.4 37.8-61.5 36-.9 29.9h2.7l108-63.3 1.8-3.5Zm-15.8-14.9h-29.9l-65 37.7v30.8l94-54.5Zm-28.1-73.9-.9 41.3h29v-40.4Z',
  highlight:
    'M194.1 369.4v40.4l28.9.9v-41.3Zm151.1-112.5-58.9-35.2-5.3 1.8-20.2 13.2 32.5 21.1-99.2 58.8v21.1H223v-7.9Z',
} as const
