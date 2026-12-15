export type BookDetails = {
  title: string
  subtitle: string
  author: string
  publisher: string
  year: number
  isbn: string
  format: string
  url: string
  description: string
  highlights: string[]
}

export const book: BookDetails = {
  title: 'Trappole di Pixel',
  subtitle: 'Il lato oscuro del web design',
  author: 'Giuliano Buonvino',
  publisher: 'goodwine.click',
  year: 2026,
  isbn: '9791224732600',
  format: 'Ebook EPUB accessibile',
  url: 'https://link.goodwine.click/book',
  description:
    'Da storie vere o verosimili, un’inchiesta in sette capitoli sui dark pattern, i costi per le persone, le responsabilità di chi progetta e le regole che provano a contrastarli. Esplora anche Dark AI e oggetti phygital, e si chiude con strumenti di autodifesa, un manifesto e risorse operative.',
  highlights: ['7 capitoli', 'Oltre 140 fonti', 'Glossario e risorse per le scuole'],
}

export const bookEn: BookDetails = {
  title: 'Trappole di Pixel',
  subtitle: 'The dark side of web design',
  author: 'Giuliano Buonvino',
  publisher: 'goodwine.click',
  year: 2026,
  isbn: '9791224732600',
  format: 'Accessible EPUB ebook',
  url: 'https://link.goodwine.click/book',
  description:
    'Drawing on true or plausible stories, a seven-chapter investigation into dark patterns, their human costs, the responsibilities of designers and the rules meant to counter them. It also explores Dark AI and phygital objects, and closes with self-defence tools, a manifesto and practical resources.',
  highlights: ['7 chapters', 'Over 140 sources', 'Glossary and resources for schools'],
}

export function getBook(locale: 'it' | 'en' = 'it'): BookDetails {
  return locale === 'en' ? bookEn : book
}
