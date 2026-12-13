import { z } from "zod";
import { db } from "./db";
import { auditHtml } from "./seo-html-parser";
import { maxHtmlLength } from "./seo-audit";

const input = z.object({
  url: z.url({ protocol: /^https?$/ }).max(1500).refine(value => {
    const url = new URL(value);
    return !url.username && !url.password;
  }),
  before: z.string().max(maxHtmlLength).regex(/<[a-z][^>]*>/i).optional(),
  html: z.string().max(maxHtmlLength).regex(/<[a-z][^>]*>/i),
});

export async function save(owner: string, body: unknown) {
  const data = input.parse(body);
  const url = new URL(data.url);
  url.hash = "";
  const latest = snapshot(data.html);
  if (data.before) {
    const now = Date.now();
    await db.audit.createMany({ data: [
      { owner, url: url.href, ...snapshot(data.before), createdAt: new Date(now - 1) },
      { owner, url: url.href, ...latest, createdAt: new Date(now) },
    ] });
  } else {
    await db.audit.create({ data: { owner, url: url.href, ...latest } });
  }
  return true;
}

function snapshot(html: string) {
  const findings = auditHtml(html);
  const title = findings.find(row => row.check === "title")?.evidence?.[0]?.slice(0, 180) || "";
  const results = findings.map(({ check, status, reason }) => ({ check, status, reason }));
  return { title, results };
}

export function list(owner: string) {
  return db.audit.findMany({
    where: { owner }, orderBy: { createdAt: "desc" }, take: 100,
    select: { id: true, url: true, title: true, results: true, createdAt: true },
  });
}
