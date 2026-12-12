import { shareImage } from "@/components/site/ShareImage";
import { site, portfolioMetaTitle } from "@/content/site";

export const alt = portfolioMetaTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return shareImage(site.headline, site.headlineSub);
}
