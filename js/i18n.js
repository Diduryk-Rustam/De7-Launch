/**
 * Переклади інтерфейсу (українська та англійська).
 * Статичні тексти в HTML позначено атрибутами data-i18n, data-i18n-placeholder, data-i18n-aria;
 * динамічні тексти беремо через t('ключ').
 */
const TRANSLATIONS = {
  uk: {
    pageTitle: 'Монітор складських залишків',
    brand: 'Монітор залишків',
    title: 'Склад',
    note: 'Залишки товарів Northwind і що час дозамовити',
    themeToLight: 'Увімкнути світлу тему',
    themeToDark: 'Увімкнути темну тему',
    language: 'Мова інтерфейсу',
    summaryLabel: 'Підсумки за видимими товарами',
    metricTotal: 'товарів у списку',
    metricReorder: 'треба дозамовити',
    reorderShow: 'показати лише їх',
    reorderShowAll: '✕ показати всі',
    metricValue: 'вартість залишків',
    currencyLabel: 'Валюта',
    rateNote: 'за курсом {rate} ₴ за $1',
    filtersLabel: 'Фільтри',
    searchLabel: 'Пошук за назвою',
    searchPlaceholder: 'Знайти товар',
    sortLabel: 'Сортувати',
    sortNone: 'як у каталозі',
    sortPriceAsc: 'спершу дешевші',
    sortPriceDesc: 'спершу дорожчі',
    sortStockAsc: 'менший залишок',
    sortStockDesc: 'більший залишок',
    categoryLabel: 'Категорія',
    categoryAll: 'Усі',
    colName: 'Товар',
    colCategory: 'Категорія',
    colSupplier: 'Постачальник',
    colPrice: 'Ціна',
    colStock: 'Залишок',
    colStatus: 'Статус',
    status_ok: 'В нормі',
    status_reorder: 'Потребує дозамовлення',
    status_discontinued: 'Знято з продажу',
    gaugeTitle: 'Залишок {stock}, рівень дозамовлення {level}',
    empty: 'Таких товарів немає. Змініть пошук або категорію.',
    loading: 'Завантажуємо товари…',
    errorText: 'Не вдалося завантажити товари: сервіс Northwind не відповів. Перевірте з’єднання з інтернетом і спробуйте ще раз.',
    errorDetails: 'Технічна причина: {message}',
    retry: 'Завантажити знову',
    pagerLabel: 'Сторінки таблиці',
    pagePrev: 'Попередня сторінка',
    pageNext: 'Наступна сторінка',
    pageNumber: 'Сторінка {page}',
    pageInfo: '{from}–{to} з {total}',
    footnote: 'Дозамовлення: товар у продажу, а залишок не більший за рівень дозамовлення. Риска на шкалі залишку позначає цей рівень.',
  },
  en: {
    pageTitle: 'Stock Level Monitor',
    brand: 'Stock monitor',
    title: 'Warehouse',
    note: 'Northwind stock levels and what to reorder',
    themeToLight: 'Switch to light theme',
    themeToDark: 'Switch to dark theme',
    language: 'Interface language',
    summaryLabel: 'Totals for visible products',
    metricTotal: 'products listed',
    metricReorder: 'to reorder',
    reorderShow: 'show only these',
    reorderShowAll: '✕ show all',
    metricValue: 'stock value',
    currencyLabel: 'Currency',
    rateNote: 'at {rate} UAH per $1',
    filtersLabel: 'Filters',
    searchLabel: 'Search by name',
    searchPlaceholder: 'Find a product',
    sortLabel: 'Sort',
    sortNone: 'catalog order',
    sortPriceAsc: 'cheapest first',
    sortPriceDesc: 'most expensive first',
    sortStockAsc: 'lowest stock first',
    sortStockDesc: 'highest stock first',
    categoryLabel: 'Category',
    categoryAll: 'All',
    colName: 'Product',
    colCategory: 'Category',
    colSupplier: 'Supplier',
    colPrice: 'Price',
    colStock: 'In stock',
    colStatus: 'Status',
    status_ok: 'Sufficient',
    status_reorder: 'Reorder needed',
    status_discontinued: 'Discontinued',
    gaugeTitle: 'In stock {stock}, reorder level {level}',
    empty: 'No matching products. Change the search or category.',
    loading: 'Loading products…',
    errorText: 'Could not load products: the Northwind service did not respond. Check your internet connection and try again.',
    errorDetails: 'Technical reason: {message}',
    retry: 'Load again',
    pagerLabel: 'Table pages',
    pagePrev: 'Previous page',
    pageNext: 'Next page',
    pageNumber: 'Page {page}',
    pageInfo: '{from}–{to} of {total}',
    footnote: 'Reorder rule: the product is on sale and its stock is at or below the reorder level. The tick on the stock bar marks that level.',
  },
};

const SUPPORTED_LANGUAGES = Object.keys(TRANSLATIONS);
let currentLanguage = 'uk';

/** Повертає переклад за ключем і підставляє параметри {name}. */
function t(key, params = {}) {
  const text = TRANSLATIONS[currentLanguage][key] ?? TRANSLATIONS.uk[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? '');
}

/** Перекладає всі статичні елементи сторінки. */
function applyTranslations(root = document) {
  document.documentElement.lang = currentLanguage;
  document.title = t('pageTitle');
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
}

function setLanguage(language) {
  currentLanguage = SUPPORTED_LANGUAGES.includes(language) ? language : 'uk';
  localStorage.setItem('language', currentLanguage);
  applyTranslations();
}

/** Мова з минулого візиту, інакше мова браузера. */
function detectLanguage() {
  const saved = localStorage.getItem('language');
  if (SUPPORTED_LANGUAGES.includes(saved)) return saved;
  return navigator.language.toLowerCase().startsWith('uk') ? 'uk' : 'en';
}
