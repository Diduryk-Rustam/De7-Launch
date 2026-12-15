/**
 * Товар складу. Уся бізнес-логіка щодо одного товару живе тут:
 * таблиця й підсумки беруть дані лише через цей клас.
 */
class Product {
  constructor({ id, name, categoryName, supplierName, supplierCountry,
                unitPrice, unitsInStock, unitsOnOrder, reorderLevel, discontinued }) {
    this.id = id;
    this.name = name;
    this.categoryName = categoryName;
    this.supplierName = supplierName;
    this.supplierCountry = supplierCountry;
    this.unitPrice = unitPrice;
    this.unitsInStock = unitsInStock;
    this.unitsOnOrder = unitsOnOrder;
    this.reorderLevel = reorderLevel;
    this.discontinued = discontinued;
  }

  /** Створює Product з одного запису відповіді OData. */
  static fromOData(item) {
    return new Product({
      id: item.ProductID,
      name: item.ProductName,
      categoryName: item.Category ? item.Category.CategoryName : '—',
      supplierName: item.Supplier ? item.Supplier.CompanyName : '—',
      supplierCountry: item.Supplier ? item.Supplier.Country : '',
      unitPrice: Number(item.UnitPrice) || 0,
      unitsInStock: Number(item.UnitsInStock) || 0,
      unitsOnOrder: Number(item.UnitsOnOrder) || 0,
      reorderLevel: Number(item.ReorderLevel) || 0,
      discontinued: Boolean(item.Discontinued),
    });
  }

  /** Товар у продажу, а залишок не перевищує рівня дозамовлення. */
  needsReorder() {
    return !this.discontinued && this.unitsInStock <= this.reorderLevel;
  }

  /** Вартість залишку: ціна × кількість на складі. */
  get stockValue() {
    return this.unitPrice * this.unitsInStock;
  }

  /**
   * Код статусу: 'discontinued', 'reorder' або 'ok'.
   * Текст для користувача береться з перекладів (js/i18n.js) за цим кодом.
   */
  get status() {
    if (this.discontinued) return 'discontinued';
    return this.needsReorder() ? 'reorder' : 'ok';
  }
}
