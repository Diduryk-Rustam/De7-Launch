/**
 * Світла / темна тема. Підключено в <head>, щоб тема застосувалась
 * до першого малювання сторінки і не було «спалаху» світлого фону.
 */
function getPreferredTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

applyTheme(getPreferredTheme());
