import type { GetServerSideProps } from "next";
import { resort } from "../lib/resort";
import { ROOM_CATALOG } from "../lib/roomCatalog";

// sitemap.xml: the pages Google should know about.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const site = (process.env.SITE_URL || resort.siteUrl).replace(/\/$/, "");
  const urls = ["/", ...ROOM_CATALOG.map((r) => `/rooms/${r.id}`), "/policies"];
  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.write(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map((u) => `  <url><loc>${site}${u}</loc><changefreq>${u === "/" ? "weekly" : "monthly"}</changefreq></url>`).join("\n") +
      `\n</urlset>\n`
  );
  res.end();
  return { props: {} };
};
export default function Sitemap() {
  return null;
}
