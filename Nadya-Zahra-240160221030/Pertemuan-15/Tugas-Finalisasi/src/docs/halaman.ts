import type { DokumenOpenAPI } from "./openapi.ts";

const amankan = (teks: string): string =>
  teks
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export const halamanDokumentasi = (doc: DokumenOpenAPI): string => {
  const sections = Object.entries(doc.paths)
    .flatMap(([path, methods]) =>
      Object.entries(methods).map(([method, op]) => {
        const badgeClass = `badge-${method.toLowerCase()}`;
        const paramsHtml =
          op.parameters && op.parameters.length > 0
            ? `<div class="sub"><strong>Parameters:</strong><ul>${op.parameters
                .map(
                  (p) =>
                    `<li><code>${amankan(p.name)}</code> (${amankan(p.in)}, ${
                      p.required ? "wajib" : "opsional"
                    }) — ${amankan(p.description)}</li>`,
                )
                .join("")}</ul></div>`
            : "";

        const statusHtml = Object.entries(op.responses)
          .map(
            ([status, resp]) =>
              `<li><code>${amankan(status)}</code> — ${amankan(resp.description)}</li>`,
          )
          .join("");

        const authLabel =
          op.security && op.security.length > 0
            ? `<span class="auth">Bearer JWT</span>`
            : `<span class="pub">Publik</span>`;

        return `<article class="endpoint">
          <div class="ep-head">
            <span class="badge ${amankan(badgeClass)}">${amankan(method.toUpperCase())}</span>
            <code class="path">${amankan(path)}</code>
            ${authLabel}
          </div>
          <p class="summary">${amankan(op.summary)}</p>
          ${paramsHtml}
          <div class="sub"><strong>Responses:</strong><ul>${statusHtml}</ul></div>
        </article>`;
      }),
    )
    .join("\n");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${amankan(doc.info.title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 960px; margin: 0 auto; padding: 24px; color: #1e293b; background: #f8fafc; line-height: 1.5; }
    header { background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 10px; margin-bottom: 24px; }
    header h1 { margin: 0 0 8px 0; font-size: 1.5rem; }
    header p { margin: 0 0 12px 0; color: #cbd5e1; }
    header a { color: #38bdf8; }
    .endpoint { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 12px; }
    .ep-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .badge { padding: 2px 8px; border-radius: 4px; font-weight: 700; font-size: 0.75rem; color: #ffffff; }
    .badge-get { background: #0284c7; }
    .badge-post { background: #16a34a; }
    .badge-patch { background: #d97706; }
    .badge-delete { background: #dc2626; }
    .path { font-size: 0.95rem; font-weight: 600; color: #0f172a; }
    .auth { margin-left: auto; font-size: 0.75rem; background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 999px; }
    .pub { margin-left: auto; font-size: 0.75rem; background: #dcfce7; color: #166534; padding: 2px 8px; border-radius: 999px; }
    .summary { margin: 8px 0; }
    .sub { font-size: 0.875rem; color: #334155; }
    .sub ul { margin: 4px 0 0 0; padding-left: 20px; }
  </style>
</head>
<body>
  <header>
    <h1>${amankan(doc.info.title)} <small>(v${amankan(doc.info.version)})</small></h1>
    <p>${amankan(doc.info.description)}</p>
    <p>Spesifikasi mesin: <a href="/openapi.json">/openapi.json</a></p>
  </header>
  <main>
    ${sections}
  </main>
</body>
</html>`;
};
