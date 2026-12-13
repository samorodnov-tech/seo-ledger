export const auditStatuses = ["issue", "review", "pass"] as const;
export type AuditStatus = typeof auditStatuses[number];
export type AuditCheck = "title" | "description" | "canonical" | "robots" | "heading" | "images" | "language";

export type AuditFinding = {
  check: AuditCheck;
  status: AuditStatus;
  reason: "ok" | "missing" | "multiple" | "blocked" | "relative" | "invalid" | "none";
  evidence?: string[];
  count?: number;
};

export const maxHtmlLength = 160_000;

export const sampleHtml = (locale: "ru" | "en") => `<!doctype html>
<html lang="${locale}">
<head>
  <title> / </title>
  <meta name="robots" content="noindex, follow">
  <link rel="canonical" href="/services/">
</head>
<body>
  <h1>${locale === "ru" ? "Настройка веб-аналитики" : "Web analytics setup"}</h1>
  <h1>${locale === "ru" ? "Как мы работаем" : "How we work"}</h1>
  <img src="/dashboard.png">
  <img src="/decoration.svg" alt="">
</body>
</html>`;

export const seoAudit = {
  ru: {
    title: "Техническая проверка HTML",
    intro: "Вставь HTML страницы или загрузи учебный пример. Получишь список находок и подсказки по исправлению.",
    privacy: "Проверка выполняется в браузере. Скрипты и ресурсы из HTML не загружаются.",
    scope: "Отчёт оценивает исходный HTML. HTTP-статусы, заголовок X-Robots-Tag, robots.txt и фактическая индексация проверяются отдельно.",
    sample: "Загрузить учебный пример",
    sampleLabel: "На основе вымышленного примера",
    clear: "Очистить",
    html: "HTML страницы",
    check: "Проверить HTML",
    working: "Проверяю HTML…",
    report: "Отчёт по странице",
    empty: "Результаты появятся после проверки.",
    done: "Проверка завершена.",
    stale: "HTML изменился. Запусти проверку ещё раз.",
    missingInput: "Вставь HTML, чтобы запустить проверку.",
    notMarkup: "Вставь исходный HTML с тегами.",
    tooLong: "Максимум 160 000 символов HTML.",
    failed: "Не удалось завершить проверку. Попробуй ещё раз или вставь меньший фрагмент.",
    imageCount: "Изображений",
    status: { issue: "Исправить", review: "Проверить", pass: "Пройдено" },
    checks: {
      title: "Заголовок страницы <title>",
      description: "Описание страницы",
      canonical: "Канонический URL",
      robots: "Директивы для роботов",
      heading: "Основной заголовок H1",
      images: "Атрибуты alt у изображений",
      language: "Язык документа",
    },
    advice: {
      title: { ok: "В head есть один заголовок. Проверь, что он точно описывает страницу.", missing: "Добавь в head один заголовок, который описывает содержание страницы.", multiple: "Оставь один тег title в head.", invalid: "Замени технический заголовок на понятное название страницы." },
      description: { ok: "В head задано описание. Проверь, что оно отражает содержание страницы.", missing: "Добавь краткое описание страницы в meta description.", multiple: "Оставь одно описание в head." },
      canonical: { ok: "Указан один абсолютный адрес HTTP(S).", missing: "Если у страницы есть дубли или параметры, задай предпочтительный адрес через rel=canonical.", multiple: "Оставь один канонический адрес и проверь, что он ведёт на нужный URL.", relative: "Проверь, во что разворачивается адрес. Для однозначности укажи полный URL страницы.", invalid: "Укажи рабочий URL HTTP(S) в атрибуте href." },
      robots: { ok: "Среди проверенных meta robots нет noindex или none.", blocked: "В HTML есть директива, запрещающая индексацию. Убери её, если страница должна быть доступна поиску." },
      heading: { ok: "В HTML есть один непустой H1.", missing: "Добавь ясный H1, который описывает основную тему страницы.", multiple: "Проверь иерархию. Заголовки подразделов можно оформить как H2." },
      images: { ok: "У всех найденных изображений есть alt. Проверь содержание: важным изображениям нужен текст, декоративным — пустой alt.", none: "Теги img не найдены.", missing: "Добавь описательный alt значимым изображениям и пустой alt декоративным." },
      language: { ok: "На теге html указан язык.", missing: "Укажи основной язык на теге html через атрибут lang." },
    },
  },
  en: {
    title: "Technical HTML audit",
    intro: "Paste a page’s HTML or load the sample to see findings and suggested fixes.",
    privacy: "The check runs in your browser. Scripts and resources in the HTML are never loaded.",
    scope: "The report reviews source HTML. Check HTTP status, X-Robots-Tag headers, robots.txt and actual indexing separately.",
    sample: "Load sample HTML",
    sampleLabel: "Based on a fictional sample",
    clear: "Clear",
    html: "Page HTML",
    check: "Check HTML",
    working: "Checking HTML…",
    report: "Page report",
    empty: "Results will appear after the check.",
    done: "Check complete.",
    stale: "The HTML changed. Run the check again.",
    missingInput: "Paste HTML to start the check.",
    notMarkup: "Paste HTML source with tags.",
    tooLong: "The HTML limit is 160,000 characters.",
    failed: "The check could not finish. Try again or paste a smaller excerpt.",
    imageCount: "Images",
    status: { issue: "Fix", review: "Review", pass: "Passed" },
    checks: {
      title: "Page title <title>",
      description: "Meta description",
      canonical: "Canonical URL",
      robots: "Robots directives",
      heading: "Main H1 heading",
      images: "Image alt attributes",
      language: "Document language",
    },
    advice: {
      title: { ok: "The head has one title. Check that it accurately describes the page.", missing: "Add one descriptive title to the head.", multiple: "Keep a single title element in the head.", invalid: "Replace the technical placeholder with a descriptive page title." },
      description: { ok: "The head contains a description. Check that it reflects the page content.", missing: "Add a concise page summary as a meta description.", multiple: "Keep a single description in the head." },
      canonical: { ok: "The head declares one absolute HTTP(S) URL.", missing: "If this page has duplicates or URL parameters, specify the preferred URL with rel=canonical.", multiple: "Keep one canonical link and confirm it points to the intended URL.", relative: "Check what the relative URL resolves to. Use the full page URL for clarity.", invalid: "Provide a valid HTTP(S) URL in href." },
      robots: { ok: "The inspected robots meta tags contain no noindex or none directive.", blocked: "The HTML includes an indexing restriction. Remove it if this page should be searchable." },
      heading: { ok: "The HTML has one non-empty H1.", missing: "Add a clear H1 that explains the page’s main topic.", multiple: "Review the heading hierarchy. Subsections can use H2." },
      images: { ok: "All detected images have alt attributes. Check that meaningful images have text and decorative ones have empty alt.", none: "No img elements were found.", missing: "Add descriptive alt text to meaningful images and empty alt attributes to decorative ones." },
      language: { ok: "The html element declares a language.", missing: "Declare the main page language with lang on the html element." },
    },
  },
};

type Advice = Partial<Record<AuditFinding["reason"], string>>;

export function findingAdvice(locale: keyof typeof seoAudit, finding: AuditFinding): string {
  const options: Advice = seoAudit[locale].advice[finding.check];
  return options[finding.reason] ?? "";
}
