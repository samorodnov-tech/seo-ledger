import { z } from "zod";
import { db } from "./db";
import { auditHtml } from "./seo-html-parser";
import { maxHtmlLength } from "./seo-audit";

const input = z.object({
  url: z.url({ protocol: /^https?$/ }).max(1500).refine(value => {
    const url = new URL(value);
    return !url.username && !url.password;
  }),
  html: z.string().max(maxHtmlLength).regex(/<[a-z][^>]*>/i),
});

export async function save(owner: string, body: unknown) {
  const data = input.parse(body);
  const url = new URL(data.url);
  url.hash = "";
  const findings = auditHtml(data.html);
  const title = findings.find(row => row.check === "title")?.evidence?.[0]?.slice(0, 180) || "";
  const results = findings.map(({ check, status, reason }) => ({ check, status, reason }));
  await db.audit.create({ data: { owner, url: url.href, title, results } });
  return true;
}

export function list(owner: string) {
  return db.audit.findMany({
    where: { owner }, orderBy: { createdAt: "desc" }, take: 100,
    select: { id: true, url: true, title: true, results: true, createdAt: true },
  });
}
