/**
 * The files of the demo professionals (JAM-462): their photos and their
 * documents. They are made here from their storage key, so the demo puts no
 * object in a bucket and no picture of a real person in git. A demo key is
 * `demo/photo/<n>.svg` or `demo/document/<name>.pdf`. The seed writes them,
 * and `/api/fichiers/[id]` makes them on a local server only
 * (`demoFilesServed`). No other database has such a key.
 *
 * The portraits are drawn shapes, not people. Their tones are the charter's
 * tokens of `src/app/globals.css`, given by the caller: this file holds no colour.
 */

export const DEMO_KEY_PREFIX = "demo/";

/** The charter's tokens that a portrait uses. */
export const PORTRAIT_TOKENS = ["perle", "beurre", "sauge", "blanc", "taupe"] as const;
export type PortraitToken = (typeof PORTRAIT_TOKENS)[number];
export type Tones = Record<PortraitToken, string>;

/** The background and figure tokens of each portrait, in turn. */
const BACKGROUNDS: readonly PortraitToken[] = ["perle", "beurre", "sauge", "blanc", "perle"];
const FIGURES: readonly PortraitToken[] = ["sauge", "taupe", "blanc", "taupe", "sauge"];

/** Whether a server makes the demo files: a local server, never Vercel. */
export function demoFilesServed(env: Partial<Record<string, string | undefined>>): boolean {
  return !env.VERCEL && !env.VERCEL_ENV && !env.VERCEL_TARGET_ENV;
}

/** The demo key of portrait `n` and of a document. */
export function demoPhotoKey(n: number): string {
  return `${DEMO_KEY_PREFIX}photo/${n}.svg`;
}

export function demoDocumentKey(name: string): string {
  return `${DEMO_KEY_PREFIX}document/${name}.pdf`;
}

/** The value of each token in a stylesheet: `--sauge: <value>;`. */
export function tonesFrom(css: string): Tones | null {
  const tones: Partial<Tones> = {};
  for (const token of PORTRAIT_TOKENS) {
    const match = new RegExp(`--${token}:\\s*(#[0-9a-fA-F]{3,8})\\s*;`).exec(css);
    if (!match) return null;
    tones[token] = match[1];
  }
  return tones as Tones;
}

/** Portrait `n`: a head and shoulders on a plain background. */
export function demoPortrait(n: number, tones: Tones): string {
  const bg = tones[BACKGROUNDS[n % BACKGROUNDS.length]];
  const fg = tones[FIGURES[n % FIGURES.length]];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
<rect width="400" height="400" fill="${bg}"/>
<circle cx="200" cy="160" r="78" fill="${fg}"/>
<path d="M60 400c0-92 63-150 140-150s140 58 140 150z" fill="${fg}"/>
</svg>`;
}

/** A one-page PDF that says what it is: a demo document. ASCII only, Helvetica. */
export function demoPdf(title: string): Uint8Array {
  const text = title.replace(/[^\x20-\x7e]/g, "?").replace(/([()\\])/g, "\\$1");
  const stream = `BT /F1 20 Tf 72 720 Td (${text}) Tj 0 -32 Td /F1 12 Tf (Document de demonstration - Berceo, environnement local) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(body);
}

/** The bytes of a demo key, or null for a key that is not one. */
export function demoFileBytes(key: string, tones: Tones): Uint8Array | null {
  const photo = /^demo\/photo\/(\d{1,3})\.svg$/.exec(key);
  if (photo) return new TextEncoder().encode(demoPortrait(Number(photo[1]), tones));
  const document = /^demo\/document\/([a-z0-9-]{1,60})\.pdf$/.exec(key);
  if (document) return demoPdf(document[1].replace(/-/g, " ").toUpperCase());
  return null;
}

/** A demo key's bytes as the stream `/api/fichiers/[id]` sends. */
export function demoFileStream(key: string, tones: Tones): ReadableStream<Uint8Array> | null {
  const bytes = demoFileBytes(key, tones);
  if (!bytes) return null;
  return new ReadableStream({
    start(controller) {
      controller.enqueue(bytes);
      controller.close();
    },
  });
}
