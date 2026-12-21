import sanitize from "sanitize-html";

/** Keeps the formatting the editor offers and drops everything else, scripts included. */
export const sanitizeHtml = (html: string) =>
  sanitize(html, {
    allowedTags: ["p", "br", "h2", "h3", "strong", "em", "s", "u", "a", "ul", "ol", "li", "blockquote", "hr", "code"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      b: "strong",
      i: "em",
      a: (tagName, { href = "", target }) => ({
        tagName,
        attribs: { href, ...(target === "_blank" && { target, rel: "noopener noreferrer" }) },
      }),
    },
  }).trim();
