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

-- 3. Назва товару, назва категорії, назва і країна постачальника для товарів, що потребують дозамовлення за правилом з розділу 3.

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
