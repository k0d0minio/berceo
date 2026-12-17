import { describe, expect, it } from "vitest";

import { MESSAGE_MAX } from "@/lib/contact/rules";

import { keepsCut } from "./contact-form";

/**
 * JAM-889: a paste past the maximum is cut by the browser, which then fires the change. The note
 * that the text was cut must outlive that change; only a shorter text clears it.
 */
describe("the note that a pasted message was cut", () => {
  it("stays after the change the browser fires once it has cut the paste", () => {
    expect(keepsCut(true, 0, MESSAGE_MAX)).toBe(true);
  });

  it("stays while the text does not get shorter", () => {
    expect(keepsCut(true, MESSAGE_MAX, MESSAGE_MAX)).toBe(true);
  });

  it("goes when the person shortens the text", () => {
    expect(keepsCut(true, MESSAGE_MAX, MESSAGE_MAX - 1)).toBe(false);
  });

  it("does not appear on a change without a cut paste", () => {
    expect(keepsCut(false, 10, 11)).toBe(false);
  });
});
