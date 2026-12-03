import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  demoDocumentKey,
  demoFileBytes,
  demoFilesServed,
  demoPdf,
  demoPhotoKey,
  tonesFrom,
  type Tones,
} from "./files";

const text = (bytes: Uint8Array | null) => (bytes ? new TextDecoder().decode(bytes) : null);
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
const tones = tonesFrom(css) as Tones;

describe("the demo files are made from their key (JAM-462)", () => {
  it("reads the portrait tones from the charter's tokens", () => {
    expect(tones).not.toBeNull();
    expect(tonesFrom(":root { --sauge: #000; }")).toBeNull();
  });

  it("a photo key gives an SVG portrait in the charter's tones", () => {
    const svg = text(demoFileBytes(demoPhotoKey(3), tones))!;
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 400 400"/);
    const used = [...svg.matchAll(/fill="([^"]+)"/g)].map((match) => match[1]);
    for (const colour of used) expect(Object.values(tones)).toContain(colour);
  });

  it("a document key gives a one-page PDF whose cross-reference table points at each object", () => {
    const pdf = text(demoFileBytes(demoDocumentKey("diplome-sage-femme"), tones))!;
    expect(pdf.startsWith("%PDF-1.4\n")).toBe(true);
    expect(pdf).toContain("(DIPLOME SAGE FEMME) Tj");
    const offsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
    expect(offsets).toHaveLength(5);
    offsets.forEach((offset, index) => expect(pdf.slice(offset).startsWith(`${index + 1} 0 obj`)).toBe(true));
    const startxref = Number(/startxref\n(\d+)\n/.exec(pdf)![1]);
    expect(pdf.slice(startxref).startsWith("xref\n")).toBe(true);
  });

  it("escapes the PDF's string delimiters", () => {
    expect(text(demoPdf("a (b) \\ c"))).toContain("(a \\(b\\) \\\\ c) Tj");
  });

  it("any other key is not a demo file", () => {
    for (const key of ["demo/photo/x.svg", "demo/document/../a.pdf", "profiles/abc/file.pdf", "demo/photo/1.png"]) {
      expect(demoFileBytes(key, tones)).toBeNull();
    }
  });

  it("only a local server makes them: UAT, the previews and production do not", () => {
    expect(demoFilesServed({})).toBe(true);
    expect(demoFilesServed({ VERCEL: "1" })).toBe(false);
    expect(demoFilesServed({ VERCEL_ENV: "production" })).toBe(false);
    expect(demoFilesServed({ VERCEL_ENV: "preview" })).toBe(false);
    expect(demoFilesServed({ VERCEL_TARGET_ENV: "uat" })).toBe(false);
  });
});
