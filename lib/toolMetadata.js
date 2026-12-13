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

export function withToolMetadata(path, pageMetadata) {
  const tool = toolsByPath.get(path);
  const metadata = pageMetadata === undefined ? tool?.seoMetadata ?? {} : pageMetadata;
  const fallbackTitle = tool?.title || "Online Tool";
  const sourceTitle = metadata.title;
  const pageTitle =
    typeof sourceTitle === "string"
      ? stripBrandSuffix(sourceTitle) || fallbackTitle
      : sourceTitle || fallbackTitle;
  const plainTitle =
    typeof pageTitle === "string"
      ? pageTitle
      : stripBrandSuffix(pageTitle?.default) || fallbackTitle;
  const canonical =
    metadata.alternates?.canonical || `${SITE_URL}${path}`;
  const description =
    metadata.description ||
    metadata.openGraph?.description ||
    metadata.twitter?.description ||
    tool?.description ||
    `Use the free ${fallbackTitle} online with ToolsTrek.`;
  const keywords =
    metadata.keywords ||
    tool?.keywords ||
    [fallbackTitle, `free ${fallbackTitle.toLowerCase()}`, SITE_NAME];
  const socialTitle = toSocialTitle(
    metadata.openGraph?.title || metadata.twitter?.title,
    plainTitle,
  );

  return {
    ...metadata,
    title: pageTitle,
    description,
    keywords,
    alternates: {
      ...metadata.alternates,
      canonical,
    },
    openGraph: {
      images: [socialImage],
      ...metadata.openGraph,
      title: metadata.openGraph?.title || socialTitle,
      description:
        metadata.openGraph?.description ||
        metadata.twitter?.description ||
        description,
      url: metadata.openGraph?.url || canonical,
      siteName: metadata.openGraph?.siteName || SITE_NAME,
      type: metadata.openGraph?.type || "website",
    },
    twitter: {
      card: "summary_large_image",
      images: [`${SITE_URL}/brand/toolstrek-social-card.png`],
      ...metadata.twitter,
      title: metadata.twitter?.title || socialTitle,
      description:
        metadata.twitter?.description ||
        metadata.openGraph?.description ||
        description,
    },
  };
}
