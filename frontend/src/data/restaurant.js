/**
 * Core restaurant details (SRS FR-2). Single source of truth for every page,
 * so contact info and hours can be updated in one place.
 */
export const RESTAURANT = {
  name: "Café Fausse",
  tagline: "Traditional Italian flavors, reimagined",
  founded: 2010,
  address: {
    street: "1234 Culinary Ave, Suite 100",
    city: "Washington, DC 20002",
  },
  phone: "(202) 555-4567",
  phoneHref: "tel:+12025554567",
  hours: [
    { days: "Monday – Saturday", time: "5:00 PM – 11:00 PM" },
    { days: "Sunday", time: "5:00 PM – 9:00 PM" },
  ],
};

/** The five pages, in menu order; used by the navbar and footer (FR-4). */
export const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/reservations", label: "Reservations" },
  { to: "/about", label: "About Us" },
  { to: "/gallery", label: "Gallery" },
];

/** Google Maps search link for the address (opens in a new tab from ContactDetails). */
export const mapsUrl =`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${RESTAURANT.address.street}, ${RESTAURANT.address.city}`
)}`;
