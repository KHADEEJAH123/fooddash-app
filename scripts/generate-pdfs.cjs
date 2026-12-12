'use strict';

const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const PDF_DIR = path.join(ROOT, 'docs', 'pdf');

const DOCS = [
  { src: '.kiro/steering/constitution.md', out: 'FoodDash-Constitution.pdf', title: 'FoodDash — Project Constitution' },
  { src: 'docs/FoodDash-SRS.md', out: 'FoodDash-SRS.pdf', title: 'FoodDash — Software Requirements Specification (SRS)' },
  { src: 'qa/08-defect-report.md', out: 'FoodDash-Defect-Report.pdf', title: 'FoodDash — QA Defect Report' },
  { src: 'qa/09-quality-dashboard.md', out: 'FoodDash-Quality-Dashboard.pdf', title: 'FoodDash — Quality Dashboard' },
  { src: 'docs/FoodDash-Demo-Guide.md', out: 'FoodDash-Demo-Guide.pdf', title: 'FoodDash — Viva & Live Demo Guide' },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatInline(text) {
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return s;
}

function mdToHtml(md) {
  const cleaned = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const lines = cleaned.split(/\r?\n/);
  const out = [];
  let inCode = false;
  let codeBuf = [];
  let inList = null; // 'ul' | 'ol'
  let inTable = false;
  let tableHeaderDone = false;

  const closeList = () => {
    if (inList) {
      out.push(`</${inList}>`);
      inList = null;
    }
  };
  const closeTable = () => {
    if (inTable) {
      out.push('</tbody></table>');
      inTable = false;
      tableHeaderDone = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine;

    if (line.trim().startsWith('```')) {
      closeList();
      closeTable();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      closeTable();
      continue;
    }

    if (trimmed === '---') {
      closeList();
      closeTable();
      out.push('<hr/>');
      continue;
    }

    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      closeList();
      const cells = trimmed.slice(1, -1).split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) {
        tableHeaderDone = true;
        continue;
      }
      if (!inTable) {
        inTable = true;
        tableHeaderDone = false;
        out.push('<table><thead><tr>');
        out.push(cells.map((c) => `<th>${formatInline(c)}</th>`).join(''));
        out.push('</tr></thead><tbody>');
      } else {
        out.push('<tr>' + cells.map((c) => `<td>${formatInline(c)}</td>`).join('') + '</tr>');
      }
      continue;
    }

    closeTable();

    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      closeList();
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${formatInline(hMatch[2])}</h${lvl}>`);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*]\s+(?:\[([ xX])\]\s+)?(.+)$/);
    if (ulMatch) {
      if (inList !== 'ul') {
        closeList();
        inList = 'ul';
        out.push('<ul>');
      }
      const box = ulMatch[1] !== undefined ? (ulMatch[1].toLowerCase() === 'x' ? '&#9745; ' : '&#9744; ') : '';
      out.push(`<li>${box}${formatInline(ulMatch[2])}</li>`);
      continue;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (inList !== 'ol') {
        closeList();
        inList = 'ol';
        out.push('<ol>');
      }
      out.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }

    closeList();
    out.push(`<p>${formatInline(trimmed)}</p>`);
  }

  closeList();
  closeTable();
  return out.join('\n');
}

function wrapHtml(title, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; line-height: 1.55; font-size: 11pt; margin: 0; padding: 0; }
  h1 { color: #c2410c; font-size: 20pt; border-bottom: 2px solid #f97316; padding-bottom: 6px; margin: 0 0 12px; }
  h2 { color: #111827; font-size: 14pt; margin: 18px 0 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; page-break-after: avoid; }
  h3 { color: #374151; font-size: 12pt; margin: 14px 0 6px; page-break-after: avoid; }
  p { margin: 6px 0; }
  ul, ol { margin: 6px 0 10px 20px; padding: 0; }
  li { margin: 3px 0; }
  code { background: #f3f4f6; padding: 1px 4px; border-radius: 4px; font-family: Consolas, monospace; font-size: 9.5pt; }
  pre { background: #111827; color: #f9fafb; padding: 10px 12px; border-radius: 6px; overflow-x: auto; font-size: 9pt; page-break-inside: avoid; }
  pre code { background: transparent; color: inherit; padding: 0; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 14px; font-size: 9.5pt; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th { background: #fff7ed; color: #9a3412; text-align: left; border: 1px solid #fed7aa; padding: 6px 8px; }
  td { border: 1px solid #e5e7eb; padding: 6px 8px; vertical-align: top; }
  hr { border: none; border-top: 1px solid #e5e7eb; margin: 14px 0; }
  a { color: #ea580c; text-decoration: none; }
</style>
</head>
<body>${bodyHtml}</body>
</html>`;
}

async function main() {
  fs.mkdirSync(PDF_DIR, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const doc of DOCS) {
      const srcPath = path.join(ROOT, doc.src);
      const outPath = path.join(PDF_DIR, doc.out);
      const md = fs.readFileSync(srcPath, 'utf8');
      const html = wrapHtml(doc.title, mdToHtml(md));
      await page.setContent(html, { waitUntil: 'load' });
      await page.pdf({
        path: outPath,
        format: 'A4',
        printBackground: true,
        margin: { top: '18mm', right: '16mm', bottom: '18mm', left: '16mm' },
        displayHeaderFooter: true,
        headerTemplate: `<div style="font-size:8px;color:#6b7280;width:100%;padding:0 16mm;text-align:right;">${escapeHtml(doc.title)}</div>`,
        footerTemplate: '<div style="font-size:8px;color:#6b7280;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>FoodDash Project Documentation</span><span>Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
      });
      console.log('Generated:', path.relative(ROOT, outPath));
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
