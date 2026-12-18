import { expect, test } from "@playwright/test";

/*
 * Story 5: the family publishes a night request on UAT, signed in as
 * `berceo-famille` through the saved session. The night is the first one the
 * calendar offers (the day after tomorrow); the form asks for a start time,
 * one child's age, one feeding and the medical-condition tick.
 */
test("famille : publier une demande de garde", async ({ page }) => {
  await page.goto("/espace/famille/demandes/nouvelle");

  await page.locator("button[data-date]:not([disabled])").first().click();

  await page.getByLabel("Heure de début").selectOption({ index: 1 });

  const children = page.getByRole("group", { name: "Nombre d'enfants" });
  await expect(children.getByText("Enfant 1", { exact: true })).toBeVisible();
  await children.getByRole("spinbutton", { name: /Âge/ }).fill("8");

  await page.getByLabel("Lait infantile").check();

  const today = new Date().toISOString().slice(0, 10);
  await page
    .getByLabel("Pourquoi souhaitez-vous être accompagné(e) la nuit ?")
    .fill(`baxter-story ${today}`);

  await page.getByLabel(/Mon enfant n'a pas de condition médicale/).check();
  await page.getByRole("button", { name: "Publier ma demande" }).click();

  await expect(page).toHaveURL(/\/espace\/famille\/demandes\/[^/?]+\?publiee=1/);
  await expect(page.getByText("Votre demande est publiée.")).toBeVisible();
});
