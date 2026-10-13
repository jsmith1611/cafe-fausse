/**
 * Gallery images (SRS FR-12): interior ambiance, dishes, and special events /
 * behind the scenes. Images without a `credit` were supplied with the project
 * brief; the rest are from Unsplash (free to use under the Unsplash License).
 */
/** Filter buttons on the Gallery page; `id` matches each image's `category` ("all" shows everything). */
export const GALLERY_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "interior", label: "Interior" },
  { id: "dishes", label: "Dishes" },
  { id: "events", label: "Events & Behind the Scenes" },
];

/** Credit for an Unsplash photo: photographer name and the photo's page. */
const unsplash = (name, slug) => ({ name, url: `https://unsplash.com/photos/${slug}` });

/**
 * Photos in display order. `width`/`height` are the file's real pixel size
 * (lets the browser reserve space before the image loads); update them if a
 * file is replaced. `alt` is read by screen readers; `title` is the caption.
 */
export const GALLERY_IMAGES = [
  {
    src: "/images/home-cafe-fausse.webp",
    width: 1600,
    height: 914,
    category: "interior",
    title: "The Grand Dining Room",
    alt: "The Café Fausse dining room with ornate gilded ceilings, crystal chandeliers and set tables",
  },
  {
    src: "/images/gallery-ribeye-steak.webp",
    width: 1024,
    height: 1024,
    category: "dishes",
    title: "Ribeye Steak",
    alt: "Ribeye steak plated with roasted vegetables and herbs",
  },
  {
    src: "/images/bts-chef-plating.webp",
    width: 910,
    height: 1400,
    category: "events",
    title: "At the Pass",
    alt: "A chef carefully plating a dish beneath copper kitchen lamps",
    credit: unsplash("Louis Hansel", "v3OlBE6-fhU"),
  },
  {
    src: "/images/dish-bruschetta.webp",
    width: 1200,
    height: 799,
    category: "dishes",
    title: "Bruschetta",
    alt: "Bruschetta topped with diced tomatoes and basil on a wooden board",
    credit: unsplash("Mike van den Bos", "F4qVqfkG2Aw"),
  },
  {
    src: "/images/gallery-special-event.webp",
    width: 1024,
    height: 1024,
    category: "events",
    title: "An Autumn Gala",
    alt: "Guests in evening wear at a candle-lit gala dinner beneath a chandelier",
  },
  {
    src: "/images/dish-vegetable-risotto.webp",
    width: 934,
    height: 1400,
    category: "dishes",
    title: "Vegetable Risotto",
    alt: "Creamy mushroom risotto garnished with parsley in a dark bowl",
    credit: unsplash("Corryn Burtenshaw", "MT_aSIwT-wU"),
  },
  {
    src: "/images/gallery-cafe-interior.webp",
    width: 1600,
    height: 914,
    category: "interior",
    title: "Evening Service",
    alt: "The dining room set for evening service with white linens and floral centerpieces",
  },
  {
    src: "/images/bts-kitchen-flame.webp",
    width: 1200,
    height: 800,
    category: "events",
    title: "Fire in the Kitchen",
    alt: "A chef flambéing a pan over a tall flame in the kitchen",
    credit: unsplash("Johnathan Macedo", "4NQEvxW2_4w"),
  },
  {
    src: "/images/dish-tiramisu.webp",
    width: 1050,
    height: 1400,
    category: "dishes",
    title: "Tiramisu",
    alt: "A slice of tiramisu with cream rosettes and cocoa dusting",
    credit: unsplash("Jay Gajjar", "lGIXXpeERSM"),
  },
  {
    src: "/images/event-wine-service.webp",
    width: 933,
    height: 1400,
    category: "events",
    title: "Wine Service",
    alt: "Red wine being decanted into glasses at a table",
    credit: unsplash("Theme Photos", "mR_lv_G7XCY"),
  },
  {
    src: "/images/bts-finishing-sauce.webp",
    width: 1200,
    height: 1200,
    category: "events",
    title: "The Finishing Touch",
    alt: "A chef spooning sauce over a plated dish",
    credit: unsplash("Urban Gyllström", "MaWMfm-HCqQ"),
  },
  {
    src: "/images/drink-red-wine.webp",
    width: 934,
    height: 1400,
    category: "dishes",
    title: "Italian Reds",
    alt: "A glass of red wine on a table set for dinner",
    credit: unsplash("Lefteris kallergis", "etWlaoFnTl4"),
  },
];
