import type { FieldDef } from "./fields";

type SystemType = {
  slug: string;
  name: string;
  singular: string;
  description: string;
  icon: string;
  fields: FieldDef[];
};

const position: FieldDef = {
  key: "imagePosition",
  label: "Photo focus",
  type: "text",
  help: "Which part stays visible when the photo is cropped, as “left% top%”. For example 50% 10%.",
  locked: true,
};
const inMenu: FieldDef = { key: "showInMenu", label: "Show in the Shop menu", type: "boolean", locked: true };

/** Content the storefront reads. Locked fields can be renamed but not removed. */
export const systemTypes: SystemType[] = [
  {
    slug: "products",
    name: "Products",
    singular: "Product",
    description: "Everything for sale, with prices, colours, sizes and photos.",
    icon: "shirt",
    fields: [
      { key: "name", label: "Name", type: "text", localized: true, required: true, locked: true },
      { key: "description", label: "Description", type: "textarea", localized: true, required: true, locked: true },
      { key: "price", label: "Price", type: "price", required: true, locked: true },
      {
        key: "compareAt",
        label: "Original price",
        type: "price",
        help: "Shown crossed out next to the price. Leave empty when the product is not on sale.",
        locked: true,
      },
      { key: "stock", label: "In stock", type: "number", required: true, locked: true },
      { key: "category", label: "Category", type: "relation", target: "categories", required: true, locked: true },
      { key: "collections", label: "Collections", type: "relation", target: "collections", multiple: true, locked: true },
      { key: "sizes", label: "Sizes", type: "tags", required: true, locked: true },
      {
        key: "colors",
        label: "Colours",
        type: "repeater",
        required: true,
        locked: true,
        fields: [
          { key: "name", label: "Colour name", type: "text", localized: true, required: true, locked: true },
          { key: "hex", label: "Swatch", type: "color", required: true, locked: true },
          { key: "images", label: "Photos", type: "gallery", required: true, locked: true },
        ],
      },
      {
        key: "rank",
        label: "Popularity order",
        type: "number",
        help: "Lower numbers come first in best sellers, new arrivals and the seasonal drop.",
        locked: true,
      },
    ],
  },
  {
    slug: "categories",
    name: "Categories",
    singular: "Category",
    description: "Product types such as jackets or hoodies. Each has its own page.",
    icon: "tag",
    fields: [
      { key: "name", label: "Name", type: "text", localized: true, required: true, locked: true },
      { key: "plural", label: "Menu name", type: "text", localized: true, required: true, locked: true },
      { key: "title", label: "Page title", type: "text", localized: true, required: true, locked: true },
      { key: "description", label: "Page description", type: "textarea", localized: true, locked: true },
      { key: "image", label: "Header photo", type: "image", required: true, locked: true },
      position,
      inMenu,
    ],
  },
  {
    slug: "collections",
    name: "Collections",
    singular: "Collection",
    description: "Groups of products, such as Men or Best Sellers.",
    icon: "layers",
    fields: [
      { key: "name", label: "Name", type: "text", localized: true, required: true, locked: true },
      { key: "hero", label: "Header title", type: "text", localized: true, required: true, locked: true },
      { key: "title", label: "Page title", type: "text", localized: true, required: true, locked: true },
      { key: "description", label: "Page description", type: "textarea", localized: true, locked: true },
      { key: "image", label: "Header photo", type: "image", required: true, locked: true },
      position,
      { key: "menuImage", label: "Menu photo", type: "image", help: "Portrait photo for the Shop menu on desktop.", locked: true },
      inMenu,
    ],
  },
  {
    slug: "posts",
    name: "Posts",
    singular: "Post",
    description: "Journal articles.",
    icon: "newspaper",
    fields: [
      { key: "title", label: "Title", type: "text", localized: true, required: true, locked: true },
      { key: "excerpt", label: "Summary", type: "textarea", localized: true, required: true, locked: true },
      { key: "body", label: "Article", type: "richtext", localized: true, required: true, locked: true },
      { key: "topic", label: "Topic", type: "relation", target: "topics", required: true, locked: true },
      { key: "date", label: "Date", type: "date", required: true, locked: true },
      { key: "image", label: "Photo", type: "image", required: true, locked: true },
      position,
    ],
  },
  {
    slug: "topics",
    name: "Topics",
    singular: "Topic",
    description: "Groups journal posts into tabs.",
    icon: "hash",
    fields: [{ key: "name", label: "Name", type: "text", localized: true, required: true, locked: true }],
  },
  {
    slug: "pages",
    name: "Pages",
    singular: "Page",
    description: "Text pages such as the privacy policy. A new page is live at its own address right away.",
    icon: "file-text",
    fields: [
      { key: "title", label: "Title", type: "text", localized: true, required: true, locked: true },
      { key: "excerpt", label: "Introduction", type: "textarea", localized: true, locked: true },
      { key: "body", label: "Content", type: "richtext", localized: true, required: true, locked: true },
      { key: "showInFooter", label: "Link in the footer", type: "boolean", locked: true },
    ],
  },
];
