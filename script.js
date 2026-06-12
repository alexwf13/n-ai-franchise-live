const app = document.querySelector("#app");

init();

async function init() {
  try {
    const response = await fetch("./content.md");
    if (!response.ok) throw new Error(`Cannot load content: ${response.status}`);
    const markdown = await response.text();
    const data = parseDocument(markdown);
    app.innerHTML = renderPage(data);
    bindForm();
  } catch (error) {
    app.innerHTML = `<section class="boot-state"><p>Не удалось собрать dossier.</p></section>`;
    console.error(error);
  }
}

function parseDocument(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").trimEnd().split("\n");
  const title = lines.find((line) => line.startsWith("# "))?.replace(/^#\s+/, "").trim() || "";
  const sections = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (line.startsWith("# ") || line.trim() === "---") continue;

    if (line.startsWith("## ")) {
      if (current) sections.push({ ...current, lines: trim(current.lines) });
      current = { title: line.replace(/^##\s+/, "").trim(), lines: [] };
      continue;
    }

    if (current) current.lines.push(line);
  }

  if (current) sections.push({ ...current, lines: trim(current.lines) });
  return { title, sections };
}

function renderPage(data) {
  const byTitle = Object.fromEntries(data.sections.map((section) => [section.title, section]));

  return [
    renderHero(data.title, byTitle["Фитнес будущего. Бизнес, который работает сам"]),
    renderMetrics(byTitle["Что вы получаете"]),
    renderGrowth(byTitle["Формат «у дома» растёт на 25–30% в год — несмотря ни на что"]),
    renderModel(byTitle["Простая модель: вы продаёте минуты тренировок"]),
    renderComparison(byTitle["С чем сравнивать N Студию"]),
    renderPackage(byTitle["Что входит в антифраншизу"]),
    renderAudience(byTitle["Что покупают ваши клиенты — энергия здесь, за 15 минут"]),
    renderFinance(byTitle["Откуда наши цифры"]),
    renderFounder(byTitle["Кто мы"]),
    renderPioneer(byTitle["Только для первых 10 партнёров"]),
    renderFaq(byTitle["Вопросы, которые часто задают"]),
    renderLead(byTitle["Оставьте контакт — станьте первым"]),
  ].join("");
}

function renderHero(documentTitle, section) {
  const buttons = section.lines.filter(isButton).map(extractButton);
  const body = section.lines.find((line) => line.trim() && !isButton(line));
  const [first, ...rest] = section.title.split(". ");
  const headline = `${first}.${rest.length ? ` <span>${rest.join(". ")}</span>` : ""}`;

  return `
    <section class="hero" id="top">
      <div class="hero-grid">
        <div>
          <p class="dossier-tag">${html(documentTitle)} / launch dossier</p>
          <h1>${headline}</h1>
          ${body ? `<p class="hero-subtitle">${inline(body)}</p>` : ""}
          <div class="hero-actions">
            ${buttons.map((text, index) => `<a class="btn ${index ? "secondary" : ""}" href="#lead">${inline(text)}</a>`).join("")}
          </div>
        </div>
        <aside class="hero-panel" aria-label="AI-комплекс пространственного контроля">
          <div class="hero-panel-header">
            <span>spatial control</span>
            <b>live concept</b>
          </div>
          <div class="scanner-card" aria-hidden="true">
            <div class="human-lines">
              <svg viewBox="0 0 220 240" role="img" aria-label="">
                <circle cx="110" cy="32" r="14"></circle>
                <path d="M110 48 L110 92 M76 76 L110 60 L144 76 M94 96 L78 146 M126 96 L146 146"></path>
                <path d="M76 76 L52 108 M144 76 L170 108 M78 146 L58 206 M146 146 L166 206"></path>
                <circle cx="52" cy="108" r="5"></circle>
                <circle cx="170" cy="108" r="5"></circle>
                <circle cx="58" cy="206" r="5"></circle>
                <circle cx="166" cy="206" r="5"></circle>
              </svg>
            </div>
          </div>
          <p class="hero-note">AI-контроль, EMS-минуты, формат открытия для первых партнёров.</p>
        </aside>
      </div>
    </section>
  `;
}

function renderMetrics(section) {
  const items = section.lines
    .filter((line) => line.trim().startsWith("- "))
    .map((line) => line.replace(/^-\s+/, "").trim())
    .map((line) => {
      const match = line.match(/^\*\*(.+?)\*\*\s+—\s+(.+)$/);
      return match ? { value: match[1], label: match[2] } : { value: line, label: "" };
    });
  const note = section.lines.find((line) => isWrapped(line.trim()));

  return `
    <section class="metric-band" aria-labelledby="metrics-title">
      <div class="metric-grid">
        ${items
          .map(
            (item, index) => `
              <article class="metric-card" data-index="0${index + 1}">
                <strong>${inline(item.value)}</strong>
                <span>${inline(item.label)}</span>
              </article>
            `,
          )
          .join("")}
      </div>
      ${note ? `<p class="metric-note">${inline(stripWrap(note.trim()))}</p>` : ""}
    </section>
  `;
}

function renderGrowth(section) {
  const noteIndex = section.lines.findIndex((line) => isWrapped(line.trim()));
  const bodyLines = noteIndex >= 0 ? section.lines.slice(0, noteIndex) : section.lines;
  const note = noteIndex >= 0 ? stripWrap(section.lines[noteIndex].trim()) : "";

  return `
    <section class="section light">
      <div class="inner big-number-layout">
        <div class="copy">
          <p class="section-kicker">market signal</p>
          <h2>${inline(section.title)}</h2>
          ${renderBlocks(bodyLines)}
        </div>
        <aside class="growth-card">
          <div>
            <span class="number">25–30%</span>
            <span class="label">Формат шаговой доступности растёт, пока большой фитнес стагнирует.</span>
          </div>
          ${note ? `<span class="mini">${inline(note)}</span>` : ""}
        </aside>
      </div>
    </section>
  `;
}

function renderModel(section) {
  const firstH3 = section.lines.findIndex((line) => line.startsWith("### "));
  const intro = firstH3 >= 0 ? section.lines.slice(0, firstH3) : section.lines;
  const profit = firstH3 >= 0 ? section.lines.slice(firstH3) : [];

  return `
    <section class="section violet" id="model">
      <div class="inner">
        <header class="section-head">
          <div>
            <p class="section-kicker">minute economy</p>
            <h2>${inline(section.title)}</h2>
          </div>
          <p>Визуальный центр модели — минута тренировки, а не тренерская ставка.</p>
        </header>
        <div class="model-console">
          <div class="terminal-card">
            <div class="terminal-top">
              <span>revenue logic</span>
              <span>AI EMS / subscription</span>
            </div>
            <div class="terminal-body">
              <div class="equation">
                <span><b>80–100 ₽</b><small>цена минуты</small></span>
                <span><b>10 ₽</b><small>подписка Noblerise</small></span>
                <span><b>7,5 ₽</b><small>первые 10 партнёров</small></span>
              </div>
              ${renderBlocks(intro)}
            </div>
          </div>
          <aside class="profit-card copy">
            ${renderBlocks(profit)}
          </aside>
        </div>
      </div>
    </section>
  `;
}

function renderComparison(section) {
  const tableStart = section.lines.findIndex((line) => line.trim().startsWith("|"));
  const tableEnd = findTableEnd(section.lines, tableStart);
  const intro = section.lines.slice(0, tableStart);
  const table = section.lines.slice(tableStart, tableEnd);
  const rest = section.lines.slice(tableEnd);

  return `
    <section class="section light">
      <div class="inner">
        <header class="section-head">
          <div>
            <p class="section-kicker">category battle</p>
            <h2>${inline(section.title)}</h2>
          </div>
          <div class="copy">${renderBlocks(intro)}</div>
        </header>
        <div class="comparison-board">${renderTable(table)}</div>
        <div class="understanding copy">${renderBlocks(rest)}</div>
      </div>
    </section>
  `;
}

function renderPackage(section) {
  const antiIndex = section.lines.findIndex((line) => line.startsWith("#### Антифраншиза"));
  const keyIndex = section.lines.findIndex((line) => line.startsWith("#### Под ключ"));
  const mapIndex = section.lines.findIndex((line) => line.startsWith("### Карта открытия"));
  const intro = section.lines.slice(0, antiIndex);
  const anti = section.lines.slice(antiIndex, keyIndex);
  const turnkey = section.lines.slice(keyIndex, mapIndex);
  const roadmap = section.lines.slice(mapIndex);

  return `
    <section class="section light" id="package">
      <div class="inner package-layout">
        <header class="section-head">
          <div>
            <p class="section-kicker">deal architecture</p>
            <h2>${inline(section.title)}</h2>
          </div>
          <p>Секция собрана как пакет сделки: активы, подписка, сервис открытия и карта запуска.</p>
        </header>
        <div class="paper-card copy">${renderBlocks(intro)}</div>
        <div class="package-grid">
          <article class="package-card copy">${renderBlocks(anti)}</article>
          <article class="package-card recommended copy">${renderBlocks(turnkey)}</article>
        </div>
        <div class="paper-card copy">${renderRoadmap(roadmap)}</div>
      </div>
    </section>
  `;
}

function renderAudience(section) {
  const firstH3 = section.lines.findIndex((line) => line.startsWith("### "));
  const intro = section.lines.slice(0, firstH3);
  const rest = section.lines.slice(firstH3);

  return `
    <section class="section dark">
      <div class="inner audience-grid">
        <aside class="impact-card">
          <strong>15</strong>
          <span>минут тренировки как основной продукт студии</span>
        </aside>
        <div class="copy">
          <p class="section-kicker">customer product</p>
          <h2>${inline(section.title)}</h2>
          ${renderBlocks(intro)}
          ${renderBlocks(rest)}
        </div>
      </div>
    </section>
  `;
}

function renderFinance(section) {
  const buttonLine = section.lines.find(isButton);
  const lines = section.lines.filter((line) => !isButton(line));

  return `
    <section class="section violet">
      <div class="inner">
        <header class="section-head">
          <div>
            <p class="section-kicker">financial proof</p>
            <h2>${inline(section.title)}</h2>
          </div>
          ${buttonLine ? `<a class="btn" href="#lead">${inline(extractButton(buttonLine))}</a>` : ""}
        </header>
        <div class="finance-sheet">
          <div class="copy">${renderBlocks(lines)}</div>
        </div>
      </div>
    </section>
  `;
}

function renderFounder(section) {
  const founderStart = section.lines.findIndex((line) => line.startsWith("### Артём"));
  const nobleStart = section.lines.findIndex((line) => line.startsWith("### Noblerise"));
  const founder = section.lines.slice(founderStart, nobleStart);
  const noble = section.lines.slice(nobleStart);

  return `
    <section class="section light">
      <div class="inner">
        <header class="section-head">
          <div>
            <p class="section-kicker">founder signal</p>
            <h2>${inline(section.title)}</h2>
          </div>
        </header>
        <div class="founder-layout">
          <article class="quote-card copy">${renderBlocks(founder)}</article>
          <article class="paper-card copy">${renderBlocks(noble)}</article>
        </div>
      </div>
    </section>
  `;
}

function renderPioneer(section) {
  const buttonLine = section.lines.find(isButton);
  const lines = section.lines.filter((line) => !isButton(line));

  return `
    <section class="section green">
      <div class="inner pioneer-pass">
        <div class="offer-card copy">
          <p class="section-kicker">limited founder program</p>
          <h2>${inline(section.title)}</h2>
          ${renderBlocks(lines)}
          ${buttonLine ? `<div><a class="btn" href="#lead">${inline(extractButton(buttonLine))}</a></div>` : ""}
        </div>
        <aside class="offer-stamp">
          10
          <small>первых партнёров</small>
        </aside>
      </div>
    </section>
  `;
}

function renderFaq(section) {
  const items = [];
  let current = null;

  for (const line of section.lines) {
    const question = line.trim().match(/^\*\*(.+)\*\*$/);
    if (question) {
      if (current) items.push({ ...current, answer: trim(current.answer) });
      current = { question: question[1], answer: [] };
      continue;
    }
    if (current) current.answer.push(line);
  }
  if (current) items.push({ ...current, answer: trim(current.answer) });

  return `
    <section class="section dark" id="faq">
      <div class="inner">
        <header class="section-head">
          <div>
            <p class="section-kicker">objection room</p>
            <h2>${inline(section.title)}</h2>
          </div>
        </header>
        <div class="faq-list">
          ${items
            .map(
              (item, index) => `
                <details class="faq-item" ${index === 0 ? "open" : ""}>
                  <summary>${inline(item.question)}</summary>
                  <div class="faq-answer">${renderBlocks(item.answer)}</div>
                </details>
              `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderLead(section) {
  const quote = section.lines.find((line) => line.trim().startsWith("«"));
  const cite = section.lines.find((line) => line.trim().startsWith("— "));
  const fields = section.lines.filter(isField).map(extractField);
  const buttonLine = section.lines.find(isButton);
  const copyright = section.lines.find((line) => line.trim().startsWith("©"));
  const paragraphs = section.lines.filter((line) => {
    const trimmed = line.trim();
    return trimmed && trimmed !== quote && trimmed !== cite && trimmed !== copyright && !isField(trimmed) && !isButton(trimmed);
  });

  return `
    <section class="section lead-section" id="lead">
      <div class="inner lead-layout">
        <div class="lead-copy copy">
          <p class="section-kicker">final call</p>
          <h2>${inline(section.title)}</h2>
          ${
            quote
              ? `<figure class="trout"><p>${inline(quote)}</p>${cite ? `<cite>${inline(cite)}</cite>` : ""}</figure>`
              : ""
          }
          ${paragraphs[0] ? `<p>${inline(paragraphs[0])}</p>` : ""}
          ${copyright ? `<p class="copyright">${inline(copyright)}</p>` : ""}
        </div>
        <form class="lead-form" aria-label="${html(section.title)}">
          ${fields.map(renderField).join("")}
          ${buttonLine ? `<button type="submit">${inline(extractButton(buttonLine))}</button>` : ""}
          ${paragraphs[1] ? `<p class="form-note" aria-live="polite">${inline(paragraphs[1])}</p>` : ""}
        </form>
      </div>
    </section>
  `;
}

function renderField(label, index) {
  const id = `wow-lead-${index}`;
  const isOptional = label.toLowerCase().includes("опционально");
  const isPhone = label.toLowerCase().includes("телефон");
  return `
    <label for="${id}">
      ${inline(label)}
      <input id="${id}" name="${html(label)}" type="${isPhone ? "tel" : "text"}" ${isOptional ? "" : "required"} />
    </label>
  `;
}

function renderRoadmap(lines) {
  if (!lines.length) return "";
  const title = lines[0];
  const phaseBlocks = [];
  let current = null;

  for (const line of lines.slice(1)) {
    const phaseTitle = line.trim().match(/^\*\*(Фаза .+)\*\*$/);
    if (phaseTitle) {
      if (current) phaseBlocks.push(current);
      current = { title: phaseTitle[1], steps: [] };
      continue;
    }
    if (current && /^\d+\.\s+/.test(line.trim())) current.steps.push(line);
  }

  if (current) phaseBlocks.push(current);

  return `
    <h3>${inline(title.replace(/^###\s+/, ""))}</h3>
    <div class="roadmap">
      ${phaseBlocks
        .map(
          (phase) => `
            <article class="phase">
              <h4>${inline(phase.title)}</h4>
              ${renderList(phase.steps, "ol")}
            </article>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderBlocks(lines) {
  let htmlOut = "";
  let index = 0;

  while (index < lines.length) {
    const raw = lines[index];
    const line = raw.trim();
    if (!line) {
      index += 1;
      continue;
    }

    if (line.startsWith("#### ")) {
      htmlOut += `<h4>${inline(line.replace(/^####\s+/, ""))}</h4>`;
      index += 1;
      continue;
    }
    if (line.startsWith("### ")) {
      htmlOut += `<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`;
      index += 1;
      continue;
    }
    if (line.startsWith(">")) {
      const quote = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) {
        quote.push(lines[index].replace(/^>\s?/, ""));
        index += 1;
      }
      htmlOut += `<blockquote>${renderBlocks(quote)}</blockquote>`;
      continue;
    }
    if (line.startsWith("|")) {
      const table = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        table.push(lines[index].trim());
        index += 1;
      }
      htmlOut += renderTable(table);
      continue;
    }
    if (/^-\s+/.test(line) || /^\s+-\s+/.test(raw)) {
      const list = [];
      while (index < lines.length && (/^-\s+/.test(lines[index].trim()) || /^\s+-\s+/.test(lines[index]))) {
        list.push(lines[index]);
        index += 1;
      }
      htmlOut += renderList(list, "ul");
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const list = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        list.push(lines[index]);
        index += 1;
      }
      htmlOut += renderList(list, "ol");
      continue;
    }
    if (isButton(line)) {
      htmlOut += `<div><a class="btn" href="#lead">${inline(extractButton(line))}</a></div>`;
      index += 1;
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (index < lines.length && !isBoundary(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    htmlOut += `<p>${inline(stripWrap(paragraph.join(" ")))}</p>`;
  }

  return htmlOut;
}

function renderTable(lines) {
  const rows = lines
    .filter((line) => !/^\|\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$/.test(line))
    .map((line) =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    );
  const [head = [], ...body] = rows;

  return `
    <div class="table-scroll">
      <table>
        <thead><tr>${head.map((cell) => `<th>${inline(cell)}</th>`).join("")}</tr></thead>
        <tbody>${body.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>
  `;
}

function renderList(lines, tag) {
  const items = [];
  let current = null;

  for (const line of lines) {
    const match = line.match(/^(\s*)(?:-\s+|\d+\.\s+)(.+)$/);
    if (!match) continue;
    const item = { text: match[2], children: [] };
    if (match[1].length > 0 && current) current.children.push(item);
    else {
      items.push(item);
      current = item;
    }
  }

  return `<${tag}>${items.map((item) => `<li>${inline(item.text)}${item.children.length ? renderChildren(item.children) : ""}</li>`).join("")}</${tag}>`;
}

function renderChildren(children) {
  return `<ul>${children.map((child) => `<li>${inline(child.text)}</li>`).join("")}</ul>`;
}

function bindForm() {
  const form = document.querySelector(".lead-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    form.classList.add("is-submitted");
  });
}

function findTableEnd(lines, start) {
  let index = start;
  while (index >= 0 && index < lines.length && lines[index].trim().startsWith("|")) index += 1;
  return index;
}

function isBoundary(line) {
  const trimmed = line.trim();
  return (
    !trimmed ||
    trimmed.startsWith("### ") ||
    trimmed.startsWith("#### ") ||
    trimmed.startsWith(">") ||
    trimmed.startsWith("|") ||
    trimmed.startsWith("- ") ||
    /^\s+-\s+/.test(line) ||
    /^\d+\.\s+/.test(trimmed) ||
    isButton(trimmed)
  );
}

function isButton(line) {
  return /^\[Кнопка:\s*.+\]$/.test(line.trim());
}

function isField(line) {
  return /^\[Поле формы:\s*.+\]$/.test(line.trim());
}

function extractButton(line) {
  return line.trim().replace(/^\[Кнопка:\s*/, "").replace(/\]$/, "");
}

function extractField(line) {
  return line.trim().replace(/^\[Поле формы:\s*/, "").replace(/\]$/, "");
}

function isWrapped(value) {
  return value.startsWith("*") && value.endsWith("*");
}

function stripWrap(value) {
  return isWrapped(value) ? value.slice(1, -1) : value;
}

function trim(lines) {
  const copy = [...lines];
  while (copy.length && !copy[0].trim()) copy.shift();
  while (copy.length && !copy[copy.length - 1].trim()) copy.pop();
  return copy;
}

function inline(value) {
  return html(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function html(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
