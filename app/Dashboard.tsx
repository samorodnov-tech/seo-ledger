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
  const [before, setBefore] = useState("");
  const [filter, setFilter] = useState("all");
  const current = items.find(item => item.id === selected) ?? items[0];
  const previous = current && items.slice(items.indexOf(current) + 1).find(item => item.url === current.url);
  const count = (status: AuditFinding["status"]) => current?.results.filter(item => item.status === status).length ?? "—";
  const date = (row: Report) => new Date(row.createdAt).toLocaleString(lang === "ru" ? "ru-RU" : "en-GB");
  const findings = current?.results.map(item => {
    const old = previous?.results.find(row => row.check === item.check);
    return { item, old, changed: old && (old.status !== item.status || old.reason !== item.reason) };
  }) ?? [];
  const critical = findings.filter(({ item }) => item.status === "issue");
  const reviews = findings.filter(({ item }) => item.status === "review");
  const regressed = findings.filter(({ item, old }) => old?.status === "pass" && item.status !== "pass");
  const priority = [...critical, ...reviews];
  const verdict = critical.length
    ? (en ? "Fix before launch" : "Исправить до запуска")
    : reviews.length ? (en ? "Manual review needed" : "Требуется проверка вручную")
    : (en ? "All seven HTML checks passed" : "Пройдены все семь проверок HTML");

  const visible = filter === "issues" ? priority : findings.filter(({ changed }) =>
    filter === "all" || changed);

  function download() {
    const lines = [current.url, verdict, date(current), previous ? date(previous) : "", ""];
    for (const { item, old } of visible) {
      const history = old ? t.status[old.status] + " → " : "";
      lines.push(t.checks[item.check], history + t.status[item.status], findingAdvice(lang, item), "");
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    link.download = "seo-ledger.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function loadPair() {
    const address = "https://example.org/services/";
    const title = en ? "Web analytics setup" : "Настройка веб-аналитики";
    setUrl(address);
    setBefore(sampleHtml(lang));
    setHtml(`<html lang="${lang}">
<head>
  <title>${title}</title>
  <link rel="canonical" href="${address}">
</head>
<body>
  <h1>${title}</h1>
  <img alt="" src="/decor.png">
</body>
</html>`);
  }

  return <Shell en={en} title={en ? "Page audit" : "Аудит страницы"}
    stats={[[t.status.pass, count("pass")], [t.status.issue, count("issue")], [t.status.review, count("review")]]}
    pending={pending} error={error} refresh={() => sync()}>
    <div className="workspace">
      <form className="panel" onSubmit={async event => {
        event.preventDefault();
        if (await sync({ url, html, before: before.trim() || undefined })) {
          setSelected("");
          setFilter("all");
        }
      }}>
        <h2>{en ? "New check" : "Новая проверка"}</h2>
        <button className="quiet" type="button" onClick={loadPair}>{en ? "Example · Before and after" : "Пример · До и после"}</button>
        <label>URL<input type="url" value={url} onChange={event => setUrl(event.target.value)} required maxLength={1500} placeholder="https://example.org" /></label>
        <label>{en ? "Before · optional HTML" : "До · HTML по желанию"}
          <textarea rows={4} maxLength={maxHtmlLength} className="code" value={before} onChange={e => setBefore(e.target.value)}
            placeholder={en ? "Or use the previous audit" : "Или сравнить с прошлым отчётом"} />
        </label>
        <label>{en ? "After · current HTML" : "После · текущий HTML"}<textarea rows={5} className="code" value={html} onChange={event => setHtml(event.target.value)} required placeholder="<!doctype html>…" /></label>
        {html.length > maxHtmlLength && <p role="alert">{t.tooLong}</p>}
        <button disabled={pending || html.length > maxHtmlLength}><ScanSearch aria-hidden />{t.check}</button>
        <p>{en ? "The server parses the submitted HTML. It stores the URL, title and findings. Only submit public markup." :
          "Сервер разбирает переданный HTML и сохраняет URL, заголовок и выводы. Используйте публичную разметку."}</p>
      </form>
      <section className="panel stack">
        <h2>{t.report}</h2>
        {!current ? <p>{t.empty}</p> : <>
          <label>{en ? "Last 100 checks" : "Последние 100 проверок"}
            <select value={current.id} onChange={event => { setSelected(event.target.value); setFilter("all"); }}>
              {items.map(item => <option key={item.id} value={item.id}>{date(item)} · {item.url}</option>)}
            </select>
          </label>
          <section className={"verdict " + (critical.length ? "issue" : reviews.length ? "review" : "pass")} aria-live="polite">
            <h3>{verdict}</h3>
            {regressed.length > 0 && <p>{en ? "New findings" : "Новые замечания"} · {regressed.map(({ item }) => t.checks[item.check]).join(", ")}</p>}
            {priority.length > 0 && <p>{findingAdvice(lang, priority[0].item)}</p>}
            {priority.length > 0 && <button className="quiet" onClick={() => setFilter("issues")}>
              {en ? "Open task list" : "Открыть список задач"} · {priority.length}
            </button>}
          </section>
          <h3>{current.title || current.url}</h3>
          <div className="line">
            <div className="line">
              {["all", "changes", "issues"].map((key, i) =>
                <button key={key} className="quiet" aria-pressed={filter === key}
                  disabled={key === "changes" && !previous} onClick={() => setFilter(key)}>
                  {(en ? ["All", "Changes", "To review"] : ["Все", "Изменения", "В работу"])[i]}
                </button>)}
            </div>
            <button onClick={download} disabled={!visible.length}>{en ? "Export TXT" : "Скачать TXT"}</button>
          </div>
          {previous && <p>{en ? "Compared with " : "Сравнение с версией от "}{date(previous)}</p>}
          {!visible.length && <p role="status">{en ? "No matching findings" : "По этому фильтру записей нет"}</p>}
          <div>{visible.map(({ item, old }) =>
            <details className="row" key={item.check}>
              <summary>
                <span>{t.checks[item.check]}</span>
                <span className="transition">
                  {old && <><span className={"pill " + old.status}>{t.status[old.status]}</span> → </>}
                  <span className={"pill " + item.status}>{t.status[item.status]}</span>
                </span>
              </summary>
              {old && <p><b>{en ? "Before · " : "До · "}</b>{findingAdvice(lang, old)}</p>}
              <p><b>{en ? "Current · " : "Сейчас · "}</b>{findingAdvice(lang, item)}</p>
            </details>)}</div>
        </>}
        <p>{t.scope}</p>
      </section>
    </div>
  </Shell>;
}
