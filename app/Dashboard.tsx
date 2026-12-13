"use client";

import { useState } from "react";
import { ScanSearch } from "lucide-react";
import { useItems } from "@/lib/use-items";
import { findingAdvice, maxHtmlLength, sampleHtml, seoAudit, type AuditFinding } from "@/lib/seo-audit";
import Shell from "./Shell";

type Report = { id: string; url: string; title: string; results: AuditFinding[]; createdAt: string };

export default function Dashboard({ en }: { en: boolean }) {
  const lang = en ? "en" : "ru";
  const t = seoAudit[lang];
  const { items, pending, error, sync } = useItems<Report>(en);
  const [url, setUrl] = useState("");
  const [html, setHtml] = useState("");
  const [selected, setSelected] = useState("");
  const current = items.find(item => item.id === selected) ?? items[0];
  const previous = current && items.slice(items.indexOf(current) + 1).find(item => item.url === current.url);
  const count = (status: AuditFinding["status"]) => current?.results.filter(item => item.status === status).length ?? "—";
  const date = (row: Report) => new Date(row.createdAt).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB");
  return <Shell en={en} title={en ? "Page audit" : "Аудит страницы"}
    stats={[[t.status.pass, count("pass")], [t.status.issue, count("issue")], [t.status.review, count("review")]]}
    pending={pending} error={error} refresh={() => sync()}>
    <div className="workspace">
      <form className="panel" onSubmit={async event => {
        event.preventDefault();
        if (await sync({ url, html })) setSelected("");
      }}>
        <h2>{en ? "New check" : "Новая проверка"}</h2>
        <label>URL<input type="url" value={url} onChange={event => setUrl(event.target.value)} required maxLength={1500} placeholder="https://example.org" /></label>
        <label>{t.html}<textarea rows={7} className="code" value={html} onChange={event => setHtml(event.target.value)} required placeholder="<!doctype html>…" /></label>
        {html.length > maxHtmlLength && <p role="alert">{t.tooLong}</p>}
        <button disabled={pending || html.length > maxHtmlLength}><ScanSearch aria-hidden />{t.check}</button>
        <button type="button" className="quiet" onClick={() => {
          setUrl("https://example.org/services/");
          setHtml(sampleHtml(lang));
        }}>{t.sample}</button>
        <p>{en ? "The server parses the submitted HTML. It stores the URL, title and findings. Only submit public markup." :
          "Сервер разбирает переданный HTML и сохраняет URL, заголовок и выводы. Используйте публичную разметку."}</p>
      </form>
      <section className="panel stack">
        <h2>{t.report}</h2>
        {!current ? <p>{t.empty}</p> : <>
          <label>{en ? "Last 100 checks" : "Последние 100 проверок"}
            <select value={current.id} onChange={event => setSelected(event.target.value)}>
              {items.map(item => <option key={item.id} value={item.id}>{date(item)} · {item.url}</option>)}
            </select>
          </label>
          <h3>{current.title || current.url}</h3>
          {previous && <p>{en ? "Compared with " : "Сравнение с проверкой от "}{date(previous)}</p>}
          <div>{current.results.map(finding => {
            const before = previous?.results.find(entry => entry.check === finding.check)?.status;
            return <details className="row" key={finding.check}>
              <summary>{t.checks[finding.check]} {" "}
                {before && before !== finding.status && <small>{t.status[before]} → </small>}
                <span className={"pill " + finding.status}>{t.status[finding.status]}</span>
              </summary>
              <p>{findingAdvice(lang, finding)}</p>
            </details>;
          })}</div>
        </>}
        <p>{t.scope}</p>
      </section>
    </div>
  </Shell>;
}
