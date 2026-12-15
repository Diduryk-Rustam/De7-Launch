/**
 * Українські назви категорій і товарів Northwind.
 * Сервіс віддає дані англійською, тож перекладаємо на боці сторінки.
 * Власні назви й бренди (Chang, Maxilaku, Guaraná Fantástica…) лишаються як є:
 * якщо назви немає в словнику, показуємо оригінал.
 */
const CATALOG_TRANSLATIONS = {
  uk: {
    categories: {
      'Beverages': 'Напої',
      'Condiments': 'Приправи та соуси',
      'Confections': 'Солодощі',
      'Dairy Products': 'Молочні продукти',
      'Grains/Cereals': 'Зернові та крупи',
      'Meat/Poultry': 'М’ясо та птиця',
      'Produce': 'Овочі та фрукти',
      'Seafood': 'Морепродукти',
    },
    products: {
      'Chai': 'Чай масала',
      'Aniseed Syrup': 'Анісовий сироп',
      "Chef Anton's Cajun Seasoning": 'Каджунська приправа шефа Антона',
      "Chef Anton's Gumbo Mix": 'Суміш для гамбо шефа Антона',
      "Grandma's Boysenberry Spread": 'Бабусин джем з бойзенових ягід',
      "Uncle Bob's Organic Dried Pears": 'Органічні сушені груші дядька Боба',
      'Northwoods Cranberry Sauce': 'Журавлинний соус Northwoods',
      'Ikura': 'Ікра лосося',
      'Queso Cabrales': 'Сир Кабралес',
      'Queso Manchego La Pastora': 'Сир Манчего La Pastora',
      'Konbu': 'Водорості комбу',
      'Tofu': 'Тофу',
      'Genen Shouyu': 'Соєвий соус Genen Shouyu',
      'Pavlova': 'Десерт «Павлова»',
      'Alice Mutton': 'Баранина Alice',
      'Carnarvon Tigers': 'Тигрові креветки Carnarvon',
      'Teatime Chocolate Biscuits': 'Шоколадне печиво до чаю',
      "Sir Rodney's Marmalade": 'Мармелад Sir Rodney’s',
      "Sir Rodney's Scones": 'Сконі Sir Rodney’s',
      "Gustaf's Knäckebröd": 'Хрусткі хлібці Gustaf’s',
      'Tunnbröd': 'Шведський тонкий хліб',
      'NuNuCa Nuß-Nougat-Creme': 'Горіхово-нугова паста NuNuCa',
      'Gumbär Gummibärchen': 'Жувальні ведмедики Gumbär',
      'Schoggi Schokolade': 'Шоколад Schoggi',
      'Rössle Sauerkraut': 'Квашена капуста Rössle',
      'Thüringer Rostbratwurst': 'Тюринзькі смажені ковбаски',
      'Nord-Ost Matjeshering': 'Оселедець матьєс Nord-Ost',
      'Gorgonzola Telino': 'Горгонзола Telino',
      'Mascarpone Fabioli': 'Маскарпоне Fabioli',
      'Geitost': 'Козячий бурий сир',
      'Sasquatch Ale': 'Ель Sasquatch',
      'Steeleye Stout': 'Стаут Steeleye',
      'Inlagd Sill': 'Маринований оселедець',
      'Gravad lax': 'Гравлакс',
      'Côte de Blaye': 'Вино Côte de Blaye',
      'Chartreuse verte': 'Зелений шартрез',
      'Boston Crab Meat': 'Бостонське крабове м’ясо',
      "Jack's New England Clam Chowder": 'Суп з молюсків Jack’s',
      'Singaporean Hokkien Fried Mee': 'Сінгапурська смажена локшина',
      'Ipoh Coffee': 'Кава Іпо',
      'Gula Malacca': 'Пальмовий цукор',
      'Rogede sild': 'Копчений оселедець',
      'Spegesild': 'Солоний оселедець',
      'Zaanse koeken': 'Заанське печиво',
      'Chocolade': 'Голландський шоколад',
      'Valkoinen suklaa': 'Білий шоколад',
      'Manjimup Dried Apples': 'Сушені яблука Манджимап',
      'Filo Mix': 'Суміш для тіста філо',
      'Perth Pasties': 'Пиріжки з Перта',
      'Tourtière': 'М’ясний пиріг турт’єр',
      'Pâté chinois': 'Запіканка пате шинуа',
      'Gnocchi di nonna Alice': 'Ньокі бабусі Аліче',
      'Ravioli Angelo': 'Равіолі Angelo',
      'Escargots de Bourgogne': 'Бургундські равлики',
      'Raclette Courdavault': 'Сир раклет Courdavault',
      'Camembert Pierrot': 'Камамбер Pierrot',
      "Sirop d'érable": 'Кленовий сироп',
      'Tarte au sucre': 'Цукровий пиріг',
      'Vegie-spread': 'Овочева паста',
      'Wimmers gute Semmelknödel': 'Хлібні кнедлі Wimmers',
      'Louisiana Fiery Hot Pepper Sauce': 'Луїзіанський пекучий перцевий соус',
      'Louisiana Hot Spiced Okra': 'Луїзіанська гостра бамія',
      'Laughing Lumberjack Lager': 'Лагер Laughing Lumberjack',
      'Scottish Longbreads': 'Шотландське пісочне печиво',
      'Gudbrandsdalsost': 'Норвезький бурий сир',
      'Outback Lager': 'Лагер Outback',
      'Flotemysost': 'Вершковий сир Flotemysost',
      'Mozzarella di Giovanni': 'Моцарела Giovanni',
      'Röd Kaviar': 'Червона ікра',
      'Longlife Tofu': 'Тофу тривалого зберігання',
      'Rhönbräu Klosterbier': 'Монастирське пиво Rhönbräu',
      'Lakkalikööri': 'Лікер з морошки',
      'Original Frankfurter grüne Soße': 'Франкфуртський зелений соус',
    },
  },
};

/**
 * Назва з даних поточною мовою.
 * @param {'categories'|'products'} type
 * @param {string} name оригінальна назва з сервісу
 */
function translateCatalog(type, name) {
  return CATALOG_TRANSLATIONS[currentLanguage]?.[type]?.[name] ?? name;
}
