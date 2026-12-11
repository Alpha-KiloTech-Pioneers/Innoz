const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  qr: 'M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M15 15h3v3h3v3 M15 21v-3 M21 14v1',
  palette: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.3 1.6 1.6 0 0 1 1.2-2.7H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z M7 11h.01 M10 7h.01 M15 7h.01 M18 10h.01',
  slides: 'M3 4h18v13H3z M8 21l4-4 4 4 M7 8h10 M7 12h6',
  laptop: 'M5 4h14v12H5z M5 16l-3 4h20l-3-4',
  video: 'M3 5h13v14H3z M16 10l5-3v10l-5-3z',
  chart: 'M3 3v18h18 M7 16l4-5 4 2 5-6 M16 7h4v4',
  plus: 'M12 5v14 M5 12h14',
  search: 'M21 21l-4.3-4.3 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 6v6l4 2',
  award: 'M8 14l-2 8 6-3 6 3-2-8 M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  trophy: 'M8 3h8v8a4 4 0 0 1-8 0z M8 5H4v2a4 4 0 0 0 4 4 M16 5h4v2a4 4 0 0 1-4 4 M12 15v5 M8 21h8',
  briefcase: 'M3 7h18v14H3z M8 7V3h8v4 M3 12a24 24 0 0 0 18 0 M12 12v3',
  file: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',
  archive: 'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
  shield: 'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z M9 12l2 2 4-4',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  cap: 'M2 9l10-5 10 5-10 5z M6 11v6c4 3 8 3 12 0v-6 M22 9v6',
  sparkle: 'M12 2l2.3 6.7L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2Z M20 15v6 M17 18h6',
  check: 'M4 12l5 5L20 6',
  chevron: 'M9 18l6-6-6-6',
  left: 'M19 12H5 M12 5l-7 7 7 7',
  link: 'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2 M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
  external: 'M13 4h7v7 M20 4l-9 9 M10 4H4v16h16v-6',
  flag: 'M5 22V3c5-4 9 4 15 0v12c-6 4-10-4-15 0',
  close: 'M6 6l12 12 M18 6 6 18',
  print: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 12h.01',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M2 12h20 M12 2a5 10 0 0 1 0 20 5 10 0 0 1 0-20Z',
  send: 'M22 2 7 17 M22 2l-7 20-4-9-9-4Z',
} as const
export type IconName = keyof typeof paths

export default function Icon({ name, size = 18, className = '' }: { name: IconName; size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}><path d={paths[name]} /></svg>
}
