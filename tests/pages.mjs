export const SITE = 'https://bchislett.github.io';
export const WIDTHS = [375, 768, 1440];

// Must stay byte-identical to the inline <script> in every page's <head>.
export const THEME_BOOTSTRAP =
  'try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}';

// Later tasks append their page here first (red), then build it (green).
export const PAGES = [
  { file: 'index.html', h1: /systems people actually use/i },
  { file: '404.html', h1: /isn.t here/i, indexable: false },
  { file: 'fitlens.html', h1: /FitLens/ },
  { file: 'enginuity.html', h1: /data pipeline/i },
  { file: 'teleportal.html', h1: /Teleportal/ },
  { file: 'homeserver.html', h1: /home server/i },
  { file: 'resume.html', h1: /Ben Chislett/ },
];

// Everything in the repo is published, so private data is caught by shape, never by literal.
export const PRIVATE = [
  [/\(?\b\d{3}\)?(?:[-\s.]|&nbsp;)\d{3}(?:[-\s.]|&nbsp;)\d{4}\b/, 'phone number'],
  [/\btel:/i, 'telephone link'],
  [/\b\d{10}\b/, 'ten-digit run'],
  [/\b\d+\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Crescent|Cres|Place|Lane|Way|Court)\b\.?/, 'street address'],
  [/\b[A-Z]\d[A-Z](?:[\s-]|&nbsp;)?\d[A-Z]\d\b/, 'postal code'],
  [/internal\s+notes|not\s+for\s+public\s+display/i, 'private-notes marker'],
];
