import { describe, expect, it } from "vitest";

import { missingMessage, unrated } from "./rating-form";

const labels = ["Ponctualité", "Confiance", "Soin", "Écoute"];

/** JAM-991: an unrated criterion is named in the message, and leaves it as soon as it is rated. */
describe("the unrated criteria of the review form", () => {
  it("lists the criteria with no star", () => {
    const rated = new Set(["score_1", "score_3", "score_4"]);
    expect(unrated(4, (name) => rated.has(name))).toEqual(["score_2"]);
  });

  it("names the missing criterion in the message", () => {
    expect(missingMessage(labels, ["score_2"])).toContain("Il manque : Confiance.");
  });

  it("drops a criterion's name once it is rated, and the message with the last one", () => {
    expect(missingMessage(labels, ["score_2", "score_4"])).toContain("Confiance, Écoute");
    expect(missingMessage(labels, ["score_4"])).not.toContain("Confiance");
    expect(missingMessage(labels, [])).toBeNull();
  });
});
