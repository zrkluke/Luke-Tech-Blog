import { slug } from "github-slugger";
import { marked } from "marked";

// Both languages link to the same category archive.
const localizedSlugs = new Map([["科技觀點", "tech-perspectives"]]);
const localizedTitles = new Map(
  [...localizedSlugs].map(([label, path]) => [path, label]),
);

// slugify
export const slugify = (content: string) => {
  if (!content) return null;

  return localizedSlugs.get(content) ?? slug(content);
};

// markdownify
export const markdownify = (content: string) => {
  if (!content) return null;

  return marked.parseInline(content);
};

// humanize
export const humanize = (content: string) => {
  if (!content) return null;
  const title = localizedTitles.get(content);
  if (title) return title;

  return content
    .replace(/^[\s_]+|[\s_]+$/g, "")
    .replace(/[_\s]+/g, " ")
    .replace(/^[a-z]/, function (m) {
      return m.toUpperCase();
    });
};

// plainify
export const plainify = (content: string) => {
  if (!content) return null;

  const html = marked.parse(content) as string;
  const filterBrackets = html.replace(/<\/?[^>]+(>|$)/gm, "");
  const filterSpaces = filterBrackets.replace(/[\r\n]\s*[\r\n]/gm, "").trim();
  const stripHTML = htmlEntityDecoder(filterSpaces);
  return stripHTML;
};

// strip entities for plainify
const htmlEntityDecoder = (htmlWithEntities: string): string => {
  let entityList: { [key: string]: string } = {
    "&nbsp;": " ",
    "&lt;": "<",
    "&gt;": ">",
    "&amp;": "&",
    "&quot;": '"',
    "&#39;": "'",
  };
  let htmlWithoutEntities: string = htmlWithEntities.replace(
    /(&amp;|&lt;|&gt;|&quot;|&#39;)/g,
    (entity: string): string => {
      return entityList[entity];
    },
  );
  return htmlWithoutEntities;
};
