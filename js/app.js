/**
 * Логіка сторінки: завантаження, фільтри, сортування, підсумки, таблиця,
 * а також перемикачі мови й теми.
 */
const state = {
  products: [],     // усі товари з сервісу
  search: '',
  category: '',
  sort: '',
  onlyReorder: false, // true — у таблиці лише товари, які треба дозамовити
  page: 1,          // поточна сторінка таблиці, рахуємо з 1
  view: 'loading',  // 'loading' | 'error' | 'ready'
  error: null,
};

const elements = {
  search: document.getElementById('searchInput'),
  toolbar: document.querySelector('.toolbar'),
  chips: document.getElementById('categoryChips'),
  sort: document.getElementById('sortSelect'),
  status: document.getElementById('status'),
  table: document.getElementById('productsTable'),
  body: document.getElementById('productsBody'),
  pager: document.getElementById('pager'),
  pagerInfo: document.getElementById('pagerInfo'),
  pagerPages: document.getElementById('pagerPages'),
  totalCount: document.getElementById('totalCount'),
  reorderCount: document.getElementById('reorderCount'),
  reorderFilter: document.getElementById('reorderFilter'),
  reorderHint: document.getElementById('reorderHint'),
  stockValue: document.getElementById('stockValue'),
  currencySymbol: document.getElementById('currencySymbol'),
  rateNote: document.getElementById('rateNote'),
  currencySwitch: document.querySelector('.currency-switch'),
  currencyButtons: document.querySelectorAll('.currency-option'),
  themeToggle: document.getElementById('themeToggle'),
  langButtons: document.querySelectorAll('.lang-option'),
};

/**
 * Валюта показу. Сервіс віддає ціни в доларах; гривні рахуємо за фіксованим курсом.
 * Клас Product і підсумки працюють у доларах, переводимо лише під час показу.
 */
const UAH_PER_USD = 45.35;
const CURRENCIES = {
  USD: { symbol: '$', rate: 1 },
  UAH: { symbol: '₴', rate: UAH_PER_USD },
};
let currentCurrency = localStorage.getItem('currency') === 'UAH' ? 'UAH' : 'USD';

/** Переводить суму в доларах у вибрану валюту. */
function convert(usd) {
  return usd * CURRENCIES[currentCurrency].rate;
}

/** Ціна з символом валюти, два знаки після коми: $18.00 або ₴816.30. */
function formatMoney(usd) {
  const number = convert(usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${CURRENCIES[currentCurrency].symbol}${number}`;
}
/**
 * Скільки товарів показуємо на одній сторінці таблиці. На вузькому екрані
 * рядки стають високими картками, тому там сторінка коротша.
 * Межа 880px збігається з медіазапитом карток у css/styles.css.
 */
const PAGE_SIZE = 10;
const PAGE_SIZE_MOBILE = 5;
const mobileQuery = window.matchMedia('(max-width: 880px)');

function getPageSize() {
  return mobileQuery.matches ? PAGE_SIZE_MOBILE : PAGE_SIZE;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let sortDropdown;

/* ---------- Дані: фільтр, сортування ---------- */

/** Повертає товари, які мають бути видимі з урахуванням фільтрів і сортування. */
function getVisibleProducts() {
  const query = state.search.trim().toLowerCase();

  const filtered = state.products.filter((product) => {
    // Шукаємо і за перекладеною, і за оригінальною назвою.
    const matchesName = product.name.toLowerCase().includes(query)
      || translateCatalog('products', product.name).toLowerCase().includes(query);
    const matchesCategory = !state.category || product.categoryName === state.category;
    const matchesReorder = !state.onlyReorder || product.needsReorder();
    return matchesName && matchesCategory && matchesReorder;
  });

  const comparators = {
    'price-asc': (a, b) => a.unitPrice - b.unitPrice,
    'price-desc': (a, b) => b.unitPrice - a.unitPrice,
    'stock-asc': (a, b) => a.unitsInStock - b.unitsInStock,
    'stock-desc': (a, b) => b.unitsInStock - a.unitsInStock,
  };
  const compare = comparators[state.sort];

  // filter() вже повернув нову копію, тож sort() не змінює state.products.
  return compare ? filtered.sort(compare) : filtered;
}

/* ---------- Підсумки ---------- */

/**
 * Плавно змінює число в елементі від попереднього значення до нового.
 * Останній кадр завжди показує точне значення.
 */
function animateNumber(element, target, decimals = 0) {
  const start = Number(element.dataset.value) || 0;
  element.dataset.value = target;
  cancelAnimationFrame(element.animationId);

  // Розділювач тисяч робить великі суми читабельнішими: 3,358,206.05
  const format = (value) => value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  if (reduceMotion || start === target) {
    element.textContent = format(target);
    return;
  }

  const duration = 500;
  const startTime = performance.now();
  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - (1 - progress) ** 3;
    const value = progress === 1 ? target : start + (target - start) * eased;
    element.textContent = format(value);
    if (progress < 1) element.animationId = requestAnimationFrame(step);
  };
  element.animationId = requestAnimationFrame(step);
}

/** Підсумки рахуються лише за видимими рядками. */
function renderSummary(products) {
  const reorder = products.filter((product) => product.needsReorder()).length;
  const totalValue = products.reduce((sum, product) => sum + product.stockValue, 0);

  animateNumber(elements.totalCount, products.length);
  animateNumber(elements.reorderCount, reorder);
  animateNumber(elements.stockValue, convert(totalValue), 2);
}

/* ---------- Таблиця ---------- */

function createCell(content, className) {
  const cell = document.createElement('td');
  if (content instanceof Node) cell.append(content);
  else cell.textContent = content;
  if (className) cell.className = className;
  return cell;
}

/**
 * Шкала залишку: смуга показує кількість на складі, риска — рівень дозамовлення.
 * Масштаб — утричі більший за рівень дозамовлення (але не менше 40 шт.),
 * щоб риска завжди була видна, а великі залишки просто заповнювали шкалу.
 */
function createStockGauge(product) {
  const scaleMax = Math.max(product.reorderLevel * 3, 40);
  const toPercent = (units) => `${Math.min(units / scaleMax, 1) * 100}%`;

  const wrapper = document.createElement('div');
  wrapper.className = 'stock';

  const qty = document.createElement('span');
  qty.className = 'stock-qty';
  qty.textContent = product.unitsInStock;

  const gauge = document.createElement('span');
  gauge.className = 'gauge';
  gauge.title = t('gaugeTitle', { stock: product.unitsInStock, level: product.reorderLevel });

  const fill = document.createElement('span');
  fill.className = 'gauge-fill';
  fill.style.setProperty('--fill', toPercent(product.unitsInStock));
  gauge.append(fill);

  if (product.reorderLevel > 0) {
    const mark = document.createElement('span');
    mark.className = 'gauge-mark';
    mark.style.left = toPercent(product.reorderLevel);
    gauge.append(mark);
  }

  wrapper.append(qty, gauge);
  return wrapper;
}

function createStatus(product) {
  const status = document.createElement('span');
  status.className = `state state--${product.status}`;
  status.textContent = t(`status_${product.status}`);
  return status;
}

function renderTable(products) {
  elements.body.replaceChildren();

  if (products.length === 0) {
    const row = document.createElement('tr');
    const cell = createCell(t('empty'), 'empty');
    cell.colSpan = 6;
    row.append(cell);
    elements.body.append(row);
    return;
  }

  products.forEach((product, index) => {
    const row = document.createElement('tr');
    row.classList.add('row-enter');
    // Невелика затримка для перших рядків — таблиця «набігає» хвилею.
    row.style.setProperty('--delay', `${Math.min(index, 15) * 25}ms`);
    if (product.needsReorder()) row.classList.add('row--reorder');
    if (product.discontinued) row.classList.add('row--discontinued');

    row.append(
      createCell(translateCatalog('products', product.name), 'cell-name'),
      createCell(translateCatalog('categories', product.categoryName), 'cell-muted'),
      createCell(product.supplierName, 'cell-muted'),
      createCell(formatMoney(product.unitPrice), 'num'),
      createCell(createStockGauge(product)),
      createCell(createStatus(product)),
    );
    elements.body.append(row);
  });
}

/* ---------- Сторінки ---------- */

function getPageCount(total) {
  return Math.max(1, Math.ceil(total / getPageSize()));
}

/**
 * Номери сторінок для кнопок. Якщо сторінок багато, показуємо першу, останню
 * й сусідні з поточною, а пропуски позначаємо null (виводиться як «…»).
 * Приклад для 8 сторінок і поточної 5: 1 … 4 5 6 … 8.
 */
function getPageNumbers(current, count) {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => pages.add(n));
  if (current >= count - 2) [count - 3, count - 2, count - 1].forEach((n) => pages.add(n));
  const sorted = [...pages].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) result.push(null);
    result.push(n);
  });
  return result;
}

function createPagerButton(label, page, options = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `pager-btn${options.arrow ? ' pager-btn--arrow' : ''}`;
  button.textContent = label;
  button.dataset.page = page;
  button.setAttribute('aria-label', options.ariaLabel || t('pageNumber', { page }));
  if (options.current) button.setAttribute('aria-current', 'page');
  button.disabled = Boolean(options.disabled);
  return button;
}

function renderPager(total) {
  const count = getPageCount(total);
  // Одна сторінка — перемикач не потрібен.
  const pageSize = getPageSize();
  elements.pager.hidden = total <= pageSize;
  if (elements.pager.hidden) return;

  const from = (state.page - 1) * pageSize + 1;
  const to = Math.min(state.page * pageSize, total);
  elements.pagerInfo.textContent = t('pageInfo', { from, to, total });

  const buttons = [createPagerButton('‹', state.page - 1, {
    arrow: true, ariaLabel: t('pagePrev'), disabled: state.page === 1,
  })];
  for (const page of getPageNumbers(state.page, count)) {
    if (page === null) {
      const gap = document.createElement('span');
      gap.className = 'pager-gap';
      gap.textContent = '…';
      gap.setAttribute('aria-hidden', 'true');
      buttons.push(gap);
    } else {
      buttons.push(createPagerButton(String(page), page, { current: page === state.page }));
    }
  }
  buttons.push(createPagerButton('›', state.page + 1, {
    arrow: true, ariaLabel: t('pageNext'), disabled: state.page === count,
  }));
  elements.pagerPages.replaceChildren(...buttons);
}

/**
 * Підсумки рахуються за всіма товарами, що пройшли фільтр і пошук,
 * а таблиця показує лише поточну сторінку (10 рядків, на телефоні 5).
 */
function render() {
  const visible = getVisibleProducts();
  // Якщо після фільтра сторінок стало менше, не лишаємося на неіснуючій.
  state.page = Math.min(state.page, getPageCount(visible.length));
  const pageSize = getPageSize();
  const start = (state.page - 1) * pageSize;

  renderSummary(visible);
  renderTable(visible.slice(start, start + pageSize));
  renderPager(visible.length);
}

function goToPage(page) {
  if (page === state.page) return;
  state.page = page;
  render();
  scrollToListStart();
}

/**
 * Після зміни сторінки повертаємо до початку списку: угорі екрана опиняються
 * пошук і категорії, одразу під ними — перший рядок нової сторінки.
 */
function scrollToListStart() {
  const offset = 24;
  const top = elements.toolbar.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
}

/* ---------- Категорії ---------- */

/**
 * Кнопки категорій будуються з даних, тож нові категорії з'являться самі.
 * Перебудовуємо їх і при зміні мови: підписи перекладаються й сортуються за абеткою.
 */
function renderCategoryChips() {
  const allChip = elements.chips.querySelector('[data-category=""]');
  const categories = [...new Set(state.products.map((product) => product.categoryName))]
    .map((name) => ({ name, label: translateCatalog('categories', name) }))
    .sort((a, b) => a.label.localeCompare(b.label, currentLanguage));

  const chips = categories.map(({ name, label }) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.dataset.category = name;
    chip.setAttribute('aria-pressed', String(name === state.category));
    chip.textContent = label;
    return chip;
  });
  allChip.setAttribute('aria-pressed', String(state.category === ''));
  elements.chips.replaceChildren(allChip, ...chips);
  scrollToSelectedChip('auto');
}

/**
 * На телефоні рядок категорій гортається вбік. Після зміни мови порядок кнопок
 * змінюється, тож прокручуємо рядок так, щоб вибрана категорія була по центру.
 * Гортаємо лише сам рядок (scrollTo), а не всю сторінку.
 */
function scrollToSelectedChip(behavior = 'smooth') {
  const strip = elements.chips;
  const selected = strip.querySelector('.chip[aria-pressed="true"]');
  if (!selected || strip.scrollWidth <= strip.clientWidth) return;
  const left = selected.offsetLeft - strip.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2;
  strip.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : behavior });
}

function selectCategory(category) {
  state.category = category;
  state.page = 1;
  for (const chip of elements.chips.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
  }
  scrollToSelectedChip();
  render();
}

/* ---------- Стан завантаження й помилка ---------- */

function renderStatus() {
  if (state.view === 'loading') {
    elements.status.className = 'status status--loading';
    elements.status.textContent = t('loading');
  } else if (state.view === 'error') {
    const text = document.createElement('p');
    text.textContent = t('errorText');
    const details = document.createElement('p');
    details.className = 'status-details';
    details.textContent = t('errorDetails', { message: state.error.message });
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = t('retry');
    retry.addEventListener('click', loadProducts);
    elements.status.className = 'status status--error';
    elements.status.replaceChildren(text, details, retry);
  } else {
    elements.status.className = 'status';
    elements.status.replaceChildren();
  }
}

function setControlsDisabled(disabled) {
  elements.search.disabled = disabled;
  elements.reorderFilter.disabled = disabled;
  sortDropdown.disabled = disabled;
  for (const chip of elements.chips.querySelectorAll('.chip')) chip.disabled = disabled;
}

async function loadProducts() {
  state.view = 'loading';
  renderStatus();
  elements.table.hidden = true;
  elements.pager.hidden = true;
  setControlsDisabled(true);

  try {
    state.products = await fetchAllProducts();
    renderCategoryChips();
    state.view = 'ready';
    renderStatus();
    elements.table.hidden = false;
    setControlsDisabled(false);
    render();
  } catch (error) {
    console.error(error);
    state.view = 'error';
    state.error = error;
    renderStatus();
  }
}

/* ---------- Фільтр «треба дозамовити» ---------- */

/** Оранжева плашка з кількістю — це перемикач: показує лише товари на дозамовлення. */
function updateReorderFilterUI() {
  elements.reorderFilter.setAttribute('aria-pressed', String(state.onlyReorder));
  elements.reorderHint.textContent = t(state.onlyReorder ? 'reorderShowAll' : 'reorderShow');
}

function toggleReorderFilter() {
  state.onlyReorder = !state.onlyReorder;
  state.page = 1;
  updateReorderFilterUI();
  render();
  if (state.onlyReorder) scrollToListStart();
}

/* ---------- Мова й тема ---------- */

function updateLanguageButtons() {
  elements.langButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === currentLanguage));
  });
  document.querySelector('.lang-switch').dataset.active = currentLanguage;
}

function changeLanguage(language) {
  setLanguage(language);
  updateLanguageButtons();
  updateThemeButton();
  updateCurrencyUI();
  updateReorderFilterUI();
  sortDropdown.refresh();
  renderStatus();
  if (state.view === 'ready') {
    renderCategoryChips();
    render();
  }
}

function updateThemeButton() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  elements.themeToggle.setAttribute('aria-label', t(isDark ? 'themeToLight' : 'themeToDark'));
  elements.themeToggle.title = elements.themeToggle.getAttribute('aria-label');
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.classList.add('theme-transition');
  applyTheme(next);
  localStorage.setItem('theme', next);
  updateThemeButton();
  setTimeout(() => document.documentElement.classList.remove('theme-transition'), 400);
}

/* ---------- Валюта ---------- */

function updateCurrencyUI() {
  elements.currencySymbol.textContent = CURRENCIES[currentCurrency].symbol;
  elements.currencySwitch.dataset.active = currentCurrency;
  elements.currencyButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.currency === currentCurrency));
  });
  elements.rateNote.textContent = currentCurrency === 'UAH'
    ? t('rateNote', { rate: UAH_PER_USD.toFixed(2).replace('.', currentLanguage === 'uk' ? ',' : '.') })
    : '';
}

function changeCurrency(currency) {
  if (currency === currentCurrency) return;
  currentCurrency = currency;
  localStorage.setItem('currency', currency);
  updateCurrencyUI();
  if (state.view === 'ready') render();
}

/* ---------- Події ---------- */

elements.search.addEventListener('input', (event) => {
  state.search = event.target.value;
  state.page = 1;
  render();
});
elements.chips.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (chip) selectCategory(chip.dataset.category);
});
elements.sort.addEventListener('change', (event) => {
  state.sort = event.target.value;
  state.page = 1;
  render();
});
elements.pagerPages.addEventListener('click', (event) => {
  const button = event.target.closest('.pager-btn');
  if (button && !button.disabled) goToPage(Number(button.dataset.page));
});
elements.langButtons.forEach((button) => {
  button.addEventListener('click', () => changeLanguage(button.dataset.lang));
});
elements.themeToggle.addEventListener('click', toggleTheme);
elements.reorderFilter.addEventListener('click', toggleReorderFilter);
elements.currencyButtons.forEach((button) => {
  button.addEventListener('click', () => changeCurrency(button.dataset.currency));
});

// Коли ширина екрана перетинає межу (поворот телефона, зміна вікна),
// розмір сторінки змінюється. Лишаємо на екрані той самий перший товар.
mobileQuery.addEventListener('change', (event) => {
  const oldSize = event.matches ? PAGE_SIZE : PAGE_SIZE_MOBILE;
  const firstIndex = (state.page - 1) * oldSize;
  state.page = Math.floor(firstIndex / getPageSize()) + 1;
  if (state.view === 'ready') render();
});

/* ---------- Старт ---------- */

setLanguage(detectLanguage());
sortDropdown = new Dropdown(elements.sort);
updateLanguageButtons();
updateThemeButton();
updateCurrencyUI();
loadProducts();
