/**
 * Menu content (SRS FR-5). Names, descriptions and prices match the SRS exactly.
 * Prices are numbers so they can be formatted consistently.
 */
export const MENU = [
  {
    id: "starters",
    title: "Starters",
    image: { src: "/images/dish-bruschetta.webp", alt: "Bruschetta topped with tomatoes and basil on a wooden board" },
    items: [
      { name: "Bruschetta", description: "Fresh tomatoes, basil, olive oil, and toasted baguette slices", price: 8.5 },
      { name: "Caesar Salad", description: "Crisp romaine with homemade Caesar dressing", price: 9.0 },
    ],
  },
  {
    id: "main-courses",
    title: "Main Courses",
    image: { src: "/images/gallery-ribeye-steak.webp", alt: "Ribeye steak plated with seasonal garnish" },
    items: [
      { name: "Grilled Salmon", description: "Served with lemon butter sauce and seasonal vegetables", price: 22.0 },
      { name: "Ribeye Steak", description: "12 oz prime cut with garlic mashed potatoes", price: 28.0 },
      { name: "Vegetable Risotto", description: "Creamy Arborio rice with wild mushrooms", price: 18.0 },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    image: { src: "/images/dish-tiramisu.webp", alt: "A slice of tiramisu dusted with cocoa" },
    items: [
      { name: "Tiramisu", description: "Classic Italian dessert with mascarpone", price: 7.5 },
      { name: "Cheesecake", description: "Creamy cheesecake with berry compote", price: 7.0 },
    ],
  },
  {
    id: "beverages",
    title: "Beverages",
    image: { src: "/images/drink-red-wine.webp", alt: "A glass of red wine being poured" },
    items: [
      { name: "Red Wine (Glass)", description: "A selection of Italian reds", price: 10.0 },
      { name: "White Wine (Glass)", description: "Crisp and refreshing", price: 9.0 },
      { name: "Craft Beer", description: "Local artisan brews", price: 6.0 },
      { name: "Espresso", description: "Strong and aromatic", price: 3.0 },
    ],
  },
];

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Formats a menu price as US dollars, e.g. 8.5 -> "$8.50". */
export const formatPrice = (price) => currency.format(price);
