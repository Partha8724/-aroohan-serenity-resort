import type { GetServerSideProps } from "next";
import { resort } from "../lib/resort";

// robots.txt: search engines may index the public site, not the admin panel or the API.
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const site = (process.env.SITE_URL || resort.siteUrl).replace(/\/$/, "");
  res.setHeader("Content-Type", "text/plain");
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.write(["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api/", "Disallow: /dashboard", "", `Sitemap: ${site}/sitemap.xml`, ""].join("\n"));
  res.end();
  return { props: {} };
};
export default function Robots() {
  return null;
}
