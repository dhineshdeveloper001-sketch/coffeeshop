import type { ProductDTO } from "@/types";

export const SEED_PRODUCTS: ProductDTO[] = [
  {
    id: "prod_espresso",
    name: "Espresso",
    slug: "espresso",
    description:
      "Double ristretto pulled at 9 bars from our dark-roasted Chikmagalur & Ethiopian blend. Velvety crema, dark cacao finish.",
    basePrice: 10000, // ₹100
    image: "/images/menu-espresso.jpg",
    category: "SIGNATURE",
    isAvailable: true,
  },
  {
    id: "prod_cappuccino",
    name: "Cappuccino",
    slug: "cappuccino",
    description:
      "Equal harmony of bold double espresso, velvety steamed milk, and airy microfoam finished with delicate rosetta art.",
    basePrice: 14000, // ₹140
    image: "/images/menu-cappuccino.jpg",
    category: "SIGNATURE",
    isAvailable: true,
  },
  {
    id: "prod_caramel_latte",
    name: "Caramel Latte",
    slug: "caramel-latte",
    description:
      "Silky whole milk folded over signature espresso with house-simmered burnt brown sugar caramel and a whisper of sea salt.",
    basePrice: 17000, // ₹170
    image: "/images/menu-caramel-latte.jpg",
    category: "SIGNATURE",
    isAvailable: true,
  },
  {
    id: "prod_spanish_latte",
    name: "Spanish Latte",
    slug: "spanish-latte",
    description:
      "Rich textured espresso balanced by sweetened condensed milk and velvety cream for a naturally caramelised, luxurious sip.",
    basePrice: 18000, // ₹180
    image: "/images/menu-spanish-latte.jpg",
    category: "SIGNATURE",
    isAvailable: true,
  },
  {
    id: "prod_cold_brew",
    name: "Cold Brew",
    slug: "cold-brew",
    description:
      "Single-origin beans slow-steeped for 18 hours in cold filtered water. Crisp clarity with toasted almond and cacao nib notes.",
    basePrice: 16000, // ₹160
    image: "/images/menu-cold-brew.jpg",
    category: "SIGNATURE",
    isAvailable: true,
  },
  {
    id: "prod_mocha",
    name: "Mocha",
    slug: "mocha",
    description:
      "70% single-estate dark couverture melted into freshly pulled espresso and textured milk, dusted with pure raw cacao.",
    basePrice: 19000, // ₹190
    image: "/images/menu-mocha.jpg",
    category: "SIGNATURE",
    isAvailable: true,
  },
];
