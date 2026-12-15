-- Монітор складських залишків: SQL-запити (розділ 4 завдання)
-- Таблиці: Products, Categories, Suppliers. Discontinued: 0 — у продажу, 1 — знято з продажу.

-- 1. Назви й ціни товарів, які є в продажу і коштують більше ніж 20, від найдорожчого.
SELECT p.ProductName,
       p.UnitPrice
FROM Products AS p
WHERE p.Discontinued = 0
  AND p.UnitPrice > 20
ORDER BY p.UnitPrice DESC;

-- 2. Назва товару і назва категорії для всіх товарів категорії Seafood.
SELECT p.ProductName,
       c.CategoryName
FROM Products AS p
INNER JOIN Categories AS c ON c.CategoryID = p.CategoryID
WHERE c.CategoryName = 'Seafood'
ORDER BY p.ProductName;

-- 3. Товари, що потребують дозамовлення: у продажу і UnitsInStock <= ReorderLevel.
--    LEFT JOIN, щоб товар не загубився, якщо в нього не вказано категорію чи постачальника.
SELECT p.ProductName,
       c.CategoryName,
       s.CompanyName,
       s.Country
FROM Products AS p
LEFT JOIN Categories AS c ON c.CategoryID = p.CategoryID
LEFT JOIN Suppliers  AS s ON s.SupplierID = p.SupplierID
WHERE p.Discontinued = 0
  AND p.UnitsInStock <= p.ReorderLevel
ORDER BY c.CategoryName, p.ProductName;
