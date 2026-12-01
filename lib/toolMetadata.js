import tools from "./toolsData.json";
import { SITE_NAME, SITE_URL } from "./siteConfig";

const toolsByPath = new Map(tools.map((tool) => [tool.link, tool]));
const socialImage = {
  url: `${SITE_URL}/brand/toolstrek-social-card.png`,
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — Your Online Utility Hub`,
};

function stripBrandSuffix(value) {
  if (typeof value !== "string") return value;

  return value
    .replace(/\s*[|–—-]\s*ToolsTrek\s*$/i, "")
    .replace(/^ToolsTrek\s*[|:–—-]\s*/i, "")
    .trim();
}

function toSocialTitle(value, fallback) {
  const title = stripBrandSuffix(value || fallback);
  return title ? `${title} | ${SITE_NAME}` : SITE_NAME;
}

export function withToolMetadata(path, pageMetadata = {}) {
  const tool = toolsByPath.get(path);
  const fallbackTitle = tool?.title || "Online Tool";
  const sourceTitle = pageMetadata.title;
  const pageTitle =
    typeof sourceTitle === "string"
      ? stripBrandSuffix(sourceTitle) || fallbackTitle
      : sourceTitle || fallbackTitle;
  const plainTitle =
    typeof pageTitle === "string"
      ? pageTitle
      : stripBrandSuffix(pageTitle?.default) || fallbackTitle;
  const canonical =
    pageMetadata.alternates?.canonical || `${SITE_URL}${path}`;
  const description =
    pageMetadata.description ||
    pageMetadata.openGraph?.description ||
    pageMetadata.twitter?.description ||
    tool?.description ||
    `Use the free ${fallbackTitle} online with ToolsTrek.`;
  const keywords =
    pageMetadata.keywords ||
    tool?.keywords ||
    [fallbackTitle, `free ${fallbackTitle.toLowerCase()}`, SITE_NAME];
  const socialTitle = toSocialTitle(
    pageMetadata.openGraph?.title || pageMetadata.twitter?.title,
    plainTitle,
  );

  return {
    ...pageMetadata,
    title: pageTitle,
    description,
    keywords,
    alternates: {
      ...pageMetadata.alternates,
      canonical,
    },
    openGraph: {
      images: [socialImage],
      ...pageMetadata.openGraph,
      title: pageMetadata.openGraph?.title || socialTitle,
      description:
        pageMetadata.openGraph?.description ||
        pageMetadata.twitter?.description ||
        description,
      url: pageMetadata.openGraph?.url || canonical,
      siteName: pageMetadata.openGraph?.siteName || SITE_NAME,
      type: pageMetadata.openGraph?.type || "website",
    },
    twitter: {
      card: "summary_large_image",
      images: [`${SITE_URL}/brand/toolstrek-social-card.png`],
      ...pageMetadata.twitter,
      title: pageMetadata.twitter?.title || socialTitle,
      description:
        pageMetadata.twitter?.description ||
        pageMetadata.openGraph?.description ||
        description,
    },
  };
}
