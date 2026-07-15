/* ==========================================================================
   MODEL VILLAGE RESTAURANT 469 — MENU DATA
   Single source of truth for categories, items, variants, add-ons, deals.
   ========================================================================== */

const ADD_ONS = [
  { id: "dip-sauce", name: "Extra Dip Sauce", price: 70 },
  { id: "cheese", name: "Extra Add-on Cheese", price: 60 },
];

const MENU = [
  {
    id: "pizza",
    name: "Pizza",
    icon: "🍕",
    items: [
      {
        id: "special-pizza",
        name: "Special Pizza",
        desc: "Loaded, house-special recipe topping blend.",
        variants: [
          { label: "S", price: 500 },
          { label: "M", price: 900 },
          { label: "L", price: 1100 },
          { label: "XL", price: 1650 },
        ],
        addOns: ["dip-sauce", "cheese"],
      },
      {
        id: "regular-pizza",
        name: "Regular Pizza",
        desc: "Classic crust, your everyday favourite.",
        variants: [
          { label: "Small", price: 400 },
          { label: "Medium", price: 700 },
          { label: "Large", price: 1000 },
          { label: "XL", price: 1550 },
        ],
        addOns: ["dip-sauce", "cheese"],
      },
    ],
  },
  {
    id: "new-addition",
    name: "New Addition",
    icon: "✨",
    items: [
      { id: "pizza-burger", name: "Pizza Burger", price: 450, addOns: ["dip-sauce", "cheese"] },
      { id: "pizza-paratha", name: "Pizza Paratha", price: 350, addOns: ["dip-sauce", "cheese"] },
      { id: "pizza-shawarma", name: "Pizza Shawarma", price: 350, addOns: ["dip-sauce", "cheese"] },
      { id: "malai-wings-special", name: "Malai Wings Special (10 Pcs)", price: 700, addOns: ["dip-sauce"] },
      { id: "special-chapata-roll", name: "Special Chapata Roll", price: 450, addOns: ["dip-sauce", "cheese"] },
      { id: "special-spin-roll-double", name: "Special Spin Roll Double", price: 500, addOns: ["dip-sauce", "cheese"] },
      { id: "special-behari-roll-paratha-double", name: "Special Behari Roll Paratha Double", price: 500, addOns: ["dip-sauce", "cheese"] },
      { id: "special-arabic-roll", name: "Special Arabic Roll", price: 300, addOns: ["dip-sauce", "cheese"] },
    ],
  },
  {
    id: "burgers",
    name: "Burgers",
    icon: "🍔",
    items: [
      { id: "zinger-burger", name: "Zinger Burger", price: 320, addOns: ["dip-sauce", "cheese"] },
      { id: "double-decker", name: "Double Decker", price: 550, addOns: ["dip-sauce", "cheese"] },
      { id: "mighty-burger", name: "Mighty Burger", price: 550, addOns: ["dip-sauce", "cheese"] },
      { id: "chapli-burger", name: "Chapli Burger", price: 250, addOns: ["dip-sauce", "cheese"] },
      { id: "patty-burger", name: "Patty Burger", price: 250, addOns: ["dip-sauce", "cheese"] },
    ],
  },
  {
    id: "shawarma",
    name: "Shawarma",
    icon: "🌯",
    items: [
      {
        id: "shawarma",
        name: "Shawarma",
        variants: [
          { label: "S", price: 80 },
          { label: "M", price: 120 },
          { label: "L", price: 170 },
        ],
        addOns: ["dip-sauce"],
      },
      { id: "zinger-shawarma", name: "Zinger Shawarma", price: 230, addOns: ["dip-sauce"] },
    ],
  },
  {
    id: "sides",
    name: "Sides",
    icon: "🍟",
    items: [
      {
        id: "sides-chicken-nuggets",
        name: "Chicken Nuggets",
        variants: [
          { label: "6 Pcs", price: 250 },
          { label: "10 Pcs", price: 500 },
        ],
        addOns: ["dip-sauce"],
      },
      {
        id: "simple-fries",
        name: "Simple Fries",
        variants: [
          { label: "Regular/Small", price: 350 },
          { label: "Large", price: 450 },
        ],
        addOns: ["dip-sauce"],
      },
    ],
  },
  {
    id: "wings",
    name: "Wings",
    icon: "🍗",
    items: [
      { id: "malai-wings", name: "Malai Wings", price: 700, addOns: ["dip-sauce"] },
      { id: "hot-wings", name: "Hot Wings", price: 650, addOns: ["dip-sauce"] },
      { id: "spicy-wings", name: "Spicy Wings", price: 650, addOns: ["dip-sauce"] },
    ],
  },
  {
    id: "sandwiches",
    name: "Sandwiches",
    icon: "🥪",
    items: [
      {
        id: "chicken-special",
        name: "Chicken Special",
        variants: [
          { label: "S", price: 200 },
          { label: "L", price: 300 },
        ],
        addOns: ["dip-sauce", "cheese"],
      },
      {
        id: "kabab-special",
        name: "Kabab Special",
        variants: [
          { label: "S", price: 300 },
          { label: "L", price: 400 },
        ],
        addOns: ["dip-sauce"],
      },
    ],
  },
  {
    id: "platters",
    name: "Platters",
    icon: "🍽️",
    items: [
      { id: "single-person-platter", name: "Single Person Platter", price: 400 },
      { id: "two-person-platter", name: "Two Person Platter", price: 600 },
    ],
  },
  {
    id: "broast",
    name: "Broast",
    icon: "🍖",
    items: [
      { id: "broast-half-kg", name: "Broast — Half Kg", price: 800 },
      { id: "broast-one-kg", name: "Broast — One Kg", price: 1600 },
    ],
  },
  {
    id: "pasta-loaded-fries",
    name: "Pasta & Loaded Fries",
    icon: "🍝",
    items: [
      {
        id: "macaroni",
        name: "Macaroni",
        variants: [
          { label: "S", price: 450 },
          { label: "L", price: 550 },
        ],
        addOns: ["cheese"],
      },
      {
        id: "loaded-fries",
        name: "Loaded Fries",
        variants: [
          { label: "Small", price: 350 },
          { label: "Large", price: 550 },
        ],
        addOns: ["cheese", "dip-sauce"],
      },
    ],
  },
  {
    id: "wrap-roll",
    name: "Wrap Roll",
    icon: "🌮",
    items: [
      { id: "shawarma-special-roll", name: "Shawarma Special Roll", price: 350, addOns: ["dip-sauce"] },
      { id: "paratha-roll", name: "Paratha Roll", price: 350, addOns: ["dip-sauce"] },
      { id: "chapata-roll", name: "Chapata Roll", price: 450, addOns: ["dip-sauce", "cheese"] },
    ],
  },
];

const DEALS = [
  { id: "deal-1", name: "Zinger Burger + Half Fries + Regular Drink", price: 630 },
  { id: "deal-2", name: "2 Zinger Burgers + Half Pasta + Regular Drink", price: 1150 },
  { id: "deal-3", name: "Special Small Pizza + 5 Wings + 1 Ltr Coldrink", price: 999 },
  { id: "deal-4", name: "2 Zinger Burgers + Patty Burger + Chapli Burger + 5 Wings + 1 Ltr Bottle", price: 1550 },
  { id: "deal-5", name: "Medium Pizza + 10 Hot Wings + 1 Ltr Coldrink", price: 1650 },
  { id: "deal-6", name: "2 Medium Pizzas + 5 Hot Wings + 5 Nuggets + 1.5 Ltr Coldrink", price: 2650 },
  { id: "deal-7", name: "5 Zinger Burgers + 1.5 Ltr Coldrink", price: 1800 },
  { id: "deal-8", name: "3 Half Pasta + 2 Zinger Burgers + 1 Ltr Coldrink", price: 1900 },
  { id: "deal-9", name: "Large Pizza + 10 Hot Wings + 1 Ltr Coldrink", price: 1850 },
  { id: "deal-10", name: "Large Pizza + Medium Pizza + 5 Wings + 5 Nuggets + 2.25 Ltr Coldrink", price: 3100 },
  { id: "deal-11", name: "XL Pizza + 20 Wings + 2.25 Ltr Coldrink", price: 3200 },
  { id: "deal-12", name: "Large Pizza + Medium Pizza + Small Pizza + 2.25 Ltr Coldrink", price: 3050 },
];

const RESTAURANT_INFO = {
  name: "Model Village Restaurant 469",
  openTime: "11 AM",
  closeTime: "2 AM",
  phones: ["0303-6297169", "0306-3656044"],
  taxRate: 0.16,
  deliveryCharge: 150,
};
