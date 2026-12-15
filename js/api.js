/**
 * Робота з OData-сервісом Northwind.
 */
const SERVICE_URL = 'https://services.odata.org/V4/Northwind/Northwind.svc/';

// Один запит повертає товари разом з назвами категорії й постачальника ($expand),
// а $select обмежує поля лише потрібними.
const PRODUCTS_QUERY =
  'Products' +
  '?$select=ProductID,ProductName,UnitPrice,UnitsInStock,UnitsOnOrder,ReorderLevel,Discontinued' +
  '&$expand=Category($select=CategoryName),Supplier($select=CompanyName,Country)';

// Якщо сервіс мовчить довше за цей час, перериваємо запит і показуємо помилку,
// щоб сторінка не «зависала» в стані завантаження.
const REQUEST_TIMEOUT_MS = 30000;

/**
 * fetch з обмеженням часу через AbortController.
 * @param {string} url
 * @returns {Promise<Response>}
 */
async function fetchWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`timeout ${REQUEST_TIMEOUT_MS / 1000} s`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Завантажує всі товари. Сервіс віддає дані сторінками по 20 записів
 * і додає посилання на наступну сторінку в поле "@odata.nextLink",
 * тому читаємо сторінки в циклі, доки посилання не зникне.
 * @returns {Promise<Product[]>}
 */
async function fetchAllProducts() {
  const products = [];
  let url = new URL(PRODUCTS_QUERY, SERVICE_URL).href;

  while (url) {
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    for (const item of data.value) {
      products.push(Product.fromOData(item));
    }

    // nextLink у цьому сервісі відносний, тому будуємо повну адресу від кореня сервісу.
    const nextLink = data['@odata.nextLink'];
    url = nextLink ? new URL(nextLink, SERVICE_URL).href : null;
  }

  return products;
}
