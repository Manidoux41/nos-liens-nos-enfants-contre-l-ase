import sanitizeHtml from "sanitize-html";

export const RICH_CONTENT_PREFIX = "RICH_HTML_V1\n";

const MEDIA_PATH_PATTERN =
  /^\/medias\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

const ARTICLE_HTML_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "del",
    "h2",
    "h3",
    "h4",
    "ul",
    "ol",
    "li",
    "blockquote",
    "a",
    "img",
    "hr",
  ],
  allowedAttributes: {
    a: ["href", "title"],
    img: ["src", "alt", "title"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  exclusiveFilter: (frame) => {
    if (frame.tag !== "img") return false;
    return !MEDIA_PATH_PATTERN.test(frame.attribs.src || "");
  },
};

export function sanitizeArticleContent(raw: string) {
  if (!raw.startsWith(RICH_CONTENT_PREFIX)) {
    throw new Error("Unsupported article content format.");
  }

  const submittedHtml = raw.slice(RICH_CONTENT_PREFIX.length);

  const cleanHtml = sanitizeHtml(submittedHtml, ARTICLE_HTML_OPTIONS);

  const imageIds = [
    ...new Set(
      [...cleanHtml.matchAll(/<img\b[^>]*\bsrc="\/medias\/([0-9a-f-]{36})"/gi)]
        .map((match) => match[1].toLowerCase()),
    ),
  ];

  const plainText = sanitizeHtml(cleanHtml, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim();

  return {
    content: `${RICH_CONTENT_PREFIX}${cleanHtml}`,
    imageIds,
    plainText,
  };
}

export function renderArticleHtml(content: string) {
  if (!content.startsWith(RICH_CONTENT_PREFIX)) return null;

  return sanitizeHtml(
    content.slice(RICH_CONTENT_PREFIX.length),
    ARTICLE_HTML_OPTIONS,
  );
}
