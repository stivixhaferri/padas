/** Starting content for the CMS (`scripts/seed-cms.ts`); live products are edited in the dashboard. */
export type ProductColor = { name: string; hex: string; images: string[] };
export type Category = "Jacket" | "Sweater" | "Hoodie" | "Pants" | "T-Shirt" | "Cardigan";
export type Product = {
  slug: string;
  name: string;
  price: number;
  compareAt: number;
  description: string;
  category: Category;
  collections: string[];
  sizes: string[];
  stock: number;
  colors: ProductColor[];
};

export const products: Product[] = [
  {
    "slug": "lightweight-jacket",
    "name": "Lightweight Jacket",
    "price": 189,
    "compareAt": 219,
    "description": "A versatile lightweight jacket designed for everyday comfort. Features a clean silhouette, premium construction, and easy layering for any season.",
    "category": "Jacket",
    "collections": [
      "men",
      "new-arrivals",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 29,
    "colors": [
      {
        "name": "Stone Taupe",
        "hex": "#e0d3b8",
        "images": [
          "/store/images/hpmQuhSnpoARXKHECQJ3D1iidg.webp",
          "/store/images/NKaCnHr2qphGyeeZ25p5hfAlHM.webp"
        ]
      },
      {
        "name": "Charcoal Gray",
        "hex": "#808080",
        "images": [
          "/store/images/5y0hJFfVPOLEwUHZlkq3NR3StuU.webp",
          "/store/images/0Dj10lmBittdJAPA0eEiWTEAmo.webp"
        ]
      }
    ]
  },
  {
    "slug": "soft-knit-sweater",
    "name": "Soft Knit Sweater",
    "price": 129,
    "compareAt": 159,
    "description": "A timeless knit sweater designed with a soft texture and relaxed fit for year-round styling.",
    "category": "Sweater",
    "collections": [
      "women",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 32,
    "colors": [
      {
        "name": "Brown",
        "hex": "#9a5630",
        "images": [
          "/store/images/G96HGNvdcGA3B7bURxKUdDZ1Fg.webp",
          "/store/images/P4YAcv9ko4FjOwxyUoLEikWBptE.webp"
        ]
      }
    ]
  },
  {
    "slug": "kids-everyday-hoodie",
    "name": "Kids Everyday Hoodie",
    "price": 59,
    "compareAt": 79,
    "description": "A comfortable everyday hoodie made from soft fleece fabric and designed for active kids.",
    "category": "Hoodie",
    "collections": [
      "kid",
      "best-sellers",
      "seasonal-drop"
    ],
    "sizes": [
      "4Y",
      "6Y",
      "8Y",
      "10Y"
    ],
    "stock": 38,
    "colors": [
      {
        "name": "Blue",
        "hex": "#005bd3",
        "images": [
          "/store/images/cMQj4QjMX5VobEoIS99R3rXZ4.webp",
          "/store/images/qMXGQ1i2C8CA9aNGO2EHutboqU.webp"
        ]
      },
      {
        "name": "Dark Green",
        "hex": "#1c3328",
        "images": [
          "/store/images/LhNdT4eBcxVSGjlk1mrqjlIFA0.webp",
          "/store/images/AjXBBm1bLsRV8nd8xanpf3KEyk.webp"
        ]
      },
      {
        "name": "Red",
        "hex": "#f61f1f",
        "images": [
          "/store/images/uUhniWoF1Nvp55CLPBv4al1DV1I.webp",
          "/store/images/CNaGFVULrUCrsuUDAUKXgQFh4c4.webp"
        ]
      }
    ]
  },
  {
    "slug": "utility-cargo-pants",
    "name": "Utility Cargo Pants",
    "price": 149,
    "compareAt": 179,
    "description": "Modern cargo pants featuring multiple pockets, durable fabric, and a relaxed fit for everyday wear.",
    "category": "Pants",
    "collections": [
      "men",
      "new-arrivals",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 45,
    "colors": [
      {
        "name": "Charcoal Gray",
        "hex": "#808080",
        "images": [
          "/store/images/mP7ti1bY9o5TuWWoMVBotvv7AI.webp",
          "/store/images/QBACIyOQMSOvAg3zYRciiskcoI.webp",
          "/store/images/DJYImkclmh4F4uv4CagpS3Q8m90.webp"
        ]
      }
    ]
  },
  {
    "slug": "relaxed-fit-cardigan",
    "name": "Relaxed Fit Cardigan",
    "price": 119,
    "compareAt": 149,
    "description": "A lightweight cardigan featuring a relaxed silhouette and versatile styling options.",
    "category": "Cardigan",
    "collections": [
      "women",
      "best-sellers",
      "seasonal-drop"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 56,
    "colors": [
      {
        "name": "Beige",
        "hex": "#ead8ab",
        "images": [
          "/store/images/63sXDIurCSpT8o2gjHSxExJ2wE.webp",
          "/store/images/a6TVXBjo2pWznFNuoxC272fsqk4.webp"
        ]
      },
      {
        "name": "Sage Green",
        "hex": "#89c89e",
        "images": [
          "/store/images/HkSejHUfzDqtUPU4lTdk2ETnMg.webp",
          "/store/images/DbQuul4RDPK6Wq8YFtxmBMG1gDw.webp"
        ]
      }
    ]
  },
  {
    "slug": "kids-graphic-t-shirt",
    "name": "Kids Graphic T-Shirt",
    "price": 35,
    "compareAt": 49,
    "description": "A lightweight graphic t-shirt featuring playful artwork and breathable cotton fabric.",
    "category": "T-Shirt",
    "collections": [
      "kid",
      "best-sellers"
    ],
    "sizes": [
      "4Y",
      "6Y",
      "8Y",
      "10Y"
    ],
    "stock": 24,
    "colors": [
      {
        "name": "Blue",
        "hex": "#005bd3",
        "images": [
          "/store/images/ZWLmrXkKz0o7qLd2ZRrVMxL4IE.webp",
          "/store/images/giLmjBOYmnE1uXUx5zHo6nxvOU.webp"
        ]
      },
      {
        "name": "Beige",
        "hex": "#ead8ab",
        "images": [
          "/store/images/WW7IQhhCpUdt9o6UT8vhgLvo3s4.webp"
        ]
      }
    ]
  },
  {
    "slug": "classic-hoodie",
    "name": "Classic Hoodie",
    "price": 99,
    "compareAt": 129,
    "description": "A soft fleece hoodie with a relaxed fit, designed for daily comfort and effortless styling.",
    "category": "Hoodie",
    "collections": [
      "men",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 30,
    "colors": [
      {
        "name": "Black",
        "hex": "#242322",
        "images": [
          "/store/images/qmBZIpvlzCodNZIh18j0YMwiDs.webp",
          "/store/images/7IcwE6MrNKvfUKoRD1rNgeTyFsQ.webp"
        ]
      },
      {
        "name": "Gray",
        "hex": "#cecac7",
        "images": [
          "/store/images/CPeCbxUxMnG1JC85LQSbZoOLJE.webp",
          "/store/images/17Rh7CVxWdtU2GQ3HNdfJjXFKo.webp"
        ]
      },
      {
        "name": "Dark Green",
        "hex": "#1c3328",
        "images": [
          "/store/images/rpF0GIXLBTZdk2w55PY35ukI.webp",
          "/store/images/XTsUppMcCsZP710tJjvqc8960.webp"
        ]
      }
    ]
  },
  {
    "slug": "everyday-hoodie",
    "name": "Everyday Hoodie",
    "price": 95,
    "compareAt": 120,
    "description": "An everyday hoodie crafted from soft cotton fleece for comfort and effortless style.",
    "category": "Hoodie",
    "collections": [
      "women",
      "new-arrivals",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 34,
    "colors": [
      {
        "name": "Pink",
        "hex": "#ffc0cb",
        "images": [
          "/store/images/3XAmPXEcaVunkC2JA42tVA8jUt0.webp",
          "/store/images/eLftWtJwyah046k5iZjzDO8xXg.webp"
        ]
      },
      {
        "name": "Lavender",
        "hex": "#e4baed",
        "images": [
          "/store/images/44lYEmaX35MrhOtZRZ9eD00fE.webp",
          "/store/images/NLvB3Rb3X0If4n14Rr9RkwDZbMo.webp"
        ]
      },
      {
        "name": "Beige",
        "hex": "#ead8ab",
        "images": [
          "/store/images/r9bp9sQZZdvbVdjD2Iagg61JAow.webp",
          "/store/images/k5IagPr2CFrvpGttvQ0EtjVj5B4.webp"
        ]
      }
    ]
  },
  {
    "slug": "kids-jogger-pants",
    "name": "Kids Jogger Pants",
    "price": 45,
    "compareAt": 59,
    "description": "Soft and durable jogger pants designed for all-day comfort and movement.",
    "category": "Pants",
    "collections": [
      "kid",
      "best-sellers"
    ],
    "sizes": [
      "4Y",
      "6Y",
      "8Y",
      "10Y"
    ],
    "stock": 37,
    "colors": [
      {
        "name": "Charcoal Gray",
        "hex": "#808080",
        "images": [
          "/store/images/PExG5LMZ76gr4fMSYLfgDAPW24.webp",
          "/store/images/e45z4WFQzrKSDNdqZepof89tI.webp",
          "/store/images/22snwlJwJnF1wxHdCAj8ICYTckw.webp"
        ]
      },
      {
        "name": "Lavender",
        "hex": "#e4baed",
        "images": [
          "/store/images/eW5qlMNxfC2wRtiRjc9T67EEc.webp",
          "/store/images/PTdLulFdZskVkoVkHBAX7oXLvo.webp",
          "/store/images/F464tCUWDE9SVdZtPPhcFEWIEL0.webp"
        ]
      }
    ]
  },
  {
    "slug": "oversized-graphic-tee",
    "name": "Oversized Graphic Tee",
    "price": 69,
    "compareAt": 89,
    "description": "Premium cotton t-shirt featuring a relaxed oversized fit and contemporary graphic artwork.",
    "category": "T-Shirt",
    "collections": [
      "men",
      "new-arrivals",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 26,
    "colors": [
      {
        "name": "Black",
        "hex": "#242322",
        "images": [
          "/store/images/WgUlppA7a5lb4aVvIXab2FQ2Inc.webp",
          "/store/images/daF7c4xekI32C4tZnig79Tn0FY.webp"
        ]
      },
      {
        "name": "Blue",
        "hex": "#005bd3",
        "images": [
          "/store/images/lXBb9vfDWeTwqD0Fo7Szm8ISA.webp"
        ]
      },
      {
        "name": "Beige",
        "hex": "#ead8ab",
        "images": [
          "/store/images/RUttATptrgo2RMs4SQkm0yduXU.webp"
        ]
      }
    ]
  },
  {
    "slug": "graphic-sweatshirt",
    "name": "Graphic Sweatshirt",
    "price": 109,
    "compareAt": 139,
    "description": "A premium oversized sweatshirt featuring modern graphic artwork and all-day comfort.",
    "category": "Sweater",
    "collections": [
      "women",
      "best-sellers"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 28,
    "colors": [
      {
        "name": "Charcoal Gray",
        "hex": "#808080",
        "images": [
          "/store/images/WTfQIPzt3IjYcI0uX9zy4XU8.webp",
          "/store/images/L79ngGfEsLZ6vpvTZxFDvo5bJ4g.webp"
        ]
      },
      {
        "name": "Yellow",
        "hex": "#ffe500",
        "images": [
          "/store/images/kTjeQiTn8cJNol8aGM8vnffMZbs.webp"
        ]
      },
      {
        "name": "Steel Blue",
        "hex": "#465277",
        "images": [
          "/store/images/9e8AaosjZSCcIHp5YCjXOYkSs.webp"
        ]
      }
    ]
  },
  {
    "slug": "kids-puffer-jacket",
    "name": "Kids Puffer Jacket",
    "price": 89,
    "compareAt": 119,
    "description": "A lightweight insulated puffer jacket designed to keep kids warm during cooler weather.",
    "category": "Jacket",
    "collections": [
      "kid",
      "new-arrivals",
      "best-sellers",
      "seasonal-drop"
    ],
    "sizes": [
      "4Y",
      "6Y",
      "8Y",
      "10Y"
    ],
    "stock": 52,
    "colors": [
      {
        "name": "Navy",
        "hex": "#282099",
        "images": [
          "/store/images/BcU016AUUNHFwSdt1aYdwqj4.webp",
          "/store/images/89EIUWryoeFxe8T8lWqegI4dc.webp"
        ]
      },
      {
        "name": "Sage Green",
        "hex": "#89c89e",
        "images": [
          "/store/images/dN37PAgrhnjaNVexmBo59bxVRo.webp"
        ]
      },
      {
        "name": "Orange",
        "hex": "#ff8a00",
        "images": [
          "/store/images/IC1cOHSQanyWd0ALYqvFo9uvv1c.webp"
        ]
      }
    ]
  },
  {
    "slug": "zipper-jacket",
    "name": "Zipper Jacket",
    "price": 99,
    "compareAt": 129,
    "description": "Charcoal gray zipper jacket designed for everyday comfort and casual style. Lightweight and versatile, perfect for layering or wearing solo on cool days.",
    "category": "Jacket",
    "collections": [
      "men",
      "best-sellers",
      "seasonal-drop"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 30,
    "colors": [
      {
        "name": "Charcoal Gray",
        "hex": "#808080",
        "images": [
          "/store/images/0Bqkt7LQ4Wtn1XjmDEj5KF65qg.webp",
          "/store/images/pnRmhXvhc6GcNDwMmeGpMgSGXoY.webp"
        ]
      }
    ]
  },
  {
    "slug": "high-waist-wide-leg-jeans",
    "name": "High-Waist Wide-Leg Jeans",
    "price": 109,
    "compareAt": 149,
    "description": "Effortless style meets comfort in these high-waist wide-leg jeans, designed to flatter and elongate your silhouette while providing all-day wearability.",
    "category": "Pants",
    "collections": [
      "women",
      "best-sellers",
      "seasonal-drop"
    ],
    "sizes": [
      "S",
      "M",
      "L",
      "XL"
    ],
    "stock": 45,
    "colors": [
      {
        "name": "Blue",
        "hex": "#005bd3",
        "images": [
          "/store/images/FV1tE5ZucqUtSP3s34DLDEOBNw.webp",
          "/store/images/ItLjkRxn5xVrrfjFE1r2SnKk8A.webp",
          "/store/images/4CY7iZS9b4wzul0eqO9gCkgNAhg.webp"
        ]
      }
    ]
  }
];

const pickProducts = (slugs: string[]) =>
  slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));

export const bestSellers = pickProducts([
  "everyday-hoodie", "lightweight-jacket", "zipper-jacket", "relaxed-fit-cardigan",
  "kids-graphic-t-shirt", "classic-hoodie", "kids-jogger-pants", "oversized-graphic-tee",
  "graphic-sweatshirt", "kids-puffer-jacket", "soft-knit-sweater", "kids-everyday-hoodie",
  "utility-cargo-pants", "high-waist-wide-leg-jeans",
]);
