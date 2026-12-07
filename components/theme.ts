'use client';
export type Preference={theme:'light'|'dark'|null;revision:number};
export function applyTheme(theme:'light'|'dark'){
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem('founderlab-theme',theme);}catch{/* The in-page preference still works. */}
}
