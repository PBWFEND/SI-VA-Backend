import { selesaikanRespons, type DokumenOpenAPI } from "./skema.js";

const amankan = (teks: string): string =>
  teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const halamanDokumentasi = (dokumen: DokumenOpenAPI): string => {
  const kartuEndpoint = Object.entries(dokumen.paths)
    .flatMap(([path, metodeObj]) =>
      Object.entries(metodeObj).map(([method, op]) => {
        const paramHtml =
          op.parameters && op.parameters.length > 0
            ? `<div class="block">
                <h4>Parameter</h4>
                <ul>
                  ${op.parameters
                    .map(
                      (p) =>
                        `<li><code>${amankan(p.name)}</code> (${amankan(p.in)}, ${
                          p.required ? "wajib" : "opsional"
                        }): ${amankan(p.description)}${
                          p.example !== undefined
                            ? ` — contoh: <code>${amankan(String(p.example))}</code>`
                            : ""
                        }</li>`,
                    )
                    .join("")}
                </ul>
              </div>`
            : "";

        const contohBody = op.requestBody?.content["application/json"]?.example;
        const bodyHtml =
          op.requestBody !== undefined
            ? `<div class="block">
                <h4>Request Body (${op.requestBody.required ? "wajib" : "opsional"})</h4>
                ${
                  op.requestBody.description
                    ? `<p>${amankan(op.requestBody.description)}</p>`
                    : ""
                }
                ${
                  contohBody !== undefined
                    ? `<pre><code>${amankan(JSON.stringify(contohBody, null, 2))}</code></pre>`
                    : ""
                }
              </div>`
            : "";

        const responsesHtml = Object.entries(op.responses)
          .map(([status, mentah]) => {
            const resp = selesaikanRespons(mentah, dokumen.components.responses);
            const desc = resp?.description ?? "";
            const contohResp = resp?.content?.["application/json"]?.example;
            return `<tr>
              <td class="status">${amankan(status)}</td>
              <td>${amankan(desc)}${
                contohResp !== undefined
                  ? `<details><summary>Contoh JSON</summary><pre><code>${amankan(
                      JSON.stringify(contohResp, null, 2),
                    )}</code></pre></details>`
                  : ""
              }</td>
            </tr>`;
          })
          .join("");

        const authBadge =
          op.security && op.security.length > 0
            ? `<span class="badge auth">Bearer JWT</span>`
            : `<span class="badge pub">Publik</span>`;

        return `<article class="card">
          <div class="card-head">
            <span class="method ${amankan(method.toLowerCase())}">${amankan(
              method.toUpperCase(),
            )}</span>
            <code class="path">${amankan(path)}</code>
            ${authBadge}
          </div>
          <h3>${amankan(op.summary)}</h3>
          ${op.description ? `<p class="desc">${amankan(op.description)}</p>` : ""}
          <p class="meta">Tag: ${amankan(op.tags.join(", "))} · operationId: <code>${amankan(
            op.operationId,
          )}</code></p>
          ${paramHtml}
          ${bodyHtml}
          <div class="block">
            <h4>Response</h4>
            <table>
              <thead><tr><th>Status</th><th>Keterangan</th></tr></thead>
              <tbody>${responsesHtml}</tbody>
            </table>
          </div>
        </article>`;
      }),
    )
    .join("");

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${amankan(dokumen.info.title)} — Dokumentasi API</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; line-height: 1.5; }
    main { max-width: 960px; margin: 0 auto; padding: 32px 20px 64px; }
    header { margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px solid #cbd5e1; }
    h1 { margin: 0 0 8px; font-size: 28px; }
    .version { font-size: 14px; color: #475569; margin: 0 0 10px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin-bottom: 18px; }
    .card-head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 8px; }
    .method { font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 5px; color: #fff; }
    .method.get { background: #2563eb; }
    .method.post { background: #16a34a; }
    .method.patch { background: #d97706; }
    .method.delete { background: #dc2626; }
    .path { font-size: 15px; font-weight: 600; }
    .badge { font-size: 11px; padding: 2px 8px; border-radius: 999px; margin-left: auto; }
    .badge.auth { background: #fef3c7; color: #92400e; }
    .badge.pub { background: #e0f2fe; color: #075985; }
    h3 { margin: 6px 0; font-size: 17px; }
    h4 { margin: 12px 0 6px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }
    .desc, .meta { margin: 4px 0; color: #334155; font-size: 14px; }
    .meta { color: #64748b; font-size: 12px; }
    pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { border-top: 1px solid #e2e8f0; padding: 8px; text-align: left; vertical-align: top; }
    td.status { width: 70px; font-weight: 700; font-family: monospace; }
    details { margin-top: 6px; }
    summary { cursor: pointer; color: #2563eb; font-size: 13px; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>${amankan(dokumen.info.title)}</h1>
      <p class="version">OpenAPI ${amankan(dokumen.openapi)} · Versi API ${amankan(
        dokumen.info.version,
      )} · <a href="/openapi.json">/openapi.json</a></p>
      <p>${amankan(dokumen.info.description)}</p>
      <p class="meta">Server: ${amankan(
        dokumen.servers.map((s) => `${s.url} (${s.description})`).join(" | "),
      )}</p>
    </header>
    ${kartuEndpoint}
  </main>
</body>
</html>`;
};
