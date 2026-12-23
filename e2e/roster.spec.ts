import { test, expect, type Page } from "@playwright/test";

async function add(page: Page, last: string) {
  await page.getByRole("button", { name: "Add player" }).click();
  for (const [label, value] of Object.entries({
    "First name": "Alex",
    "Last name": last,
    Position: "Keeper",
    "Date of birth": "2001-01-01",
    Sex: "F",
    "Country of origin": "Example",
    "Player phone": "555-0100",
    "Street address": "1 Test Road",
    City: "Example",
    "Previous school": "Test School",
    "Class year": "Junior",
  }))
    await page.getByLabel(label, { exact: true }).fill(value);
  for (const [label, value] of Object.entries({
    Commitment: "Interested",
    "Starting semester": "Fall",
    Scholarship: "None",
    Transfer: "No",
    "Needs tour": "Yes",
  }))
    await page.getByRole("combobox", { name: label }).selectOption(value);
  await page.getByRole("button", { name: "Save player" }).click();
  await expect(
    page.getByRole("article").filter({ hasText: "Alex " + last }),
  ).toBeVisible();
}

test("manage the roster across reloads", async ({ page }) => {
  await page.goto("/");
  await add(page, "Alpha");
  await page.reload();
  const rows = page.getByRole("article");
  const row = rows.filter({ hasText: "Alex Alpha" });
  await expect(row).toContainText("Keeper");
  await expect(row).toContainText("Test School");
  await row.getByText("Edit player").click();
  await page.getByLabel("Commitment").selectOption("Committed");
  await page.getByLabel("Position").fill("Forward");
  await page.getByLabel(/Highlight links/).fill("file:///invalid");
  await page.getByText("Save player").click();
  await expect(page.getByRole("alert")).toContainText("highlights");
  await page.getByLabel(/Highlight links/).fill("https://example.org/clip");
  await page.getByText("Save player").click();
  await expect(row).toContainText("Committed");
  await add(page, "Zulu");
  await page.reload();
  await expect(row).toContainText("Forward");
  await row.getByText("Forms and contact").click();
  await expect(row.getByRole("link")).toHaveAttribute(
    "href",
    "https://example.org/clip",
  );
  await row.getByLabel("CDF").click();
  await expect(row).toContainText("25%");
  await page.reload();
  await expect(row).toContainText("25%");
  await expect(rows.first()).toContainText("0%");
  await row.getByText("Forms and contact").click();
  await row.getByLabel("CDF").click();
  await expect(row).toContainText("0%");
  await page.reload();
  await expect(row).toContainText("0%");
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await page.getByLabel("Sort by").selectOption("Last name");
    await expect(rows.first()).toContainText("Alpha");
    await page.getByLabel("Search").fill("zulu");
    await expect(rows).toHaveCount(1);
    await page.getByLabel("Search").clear();
    await page.getByLabel("Commitment").selectOption("Committed");
    await expect(rows).toHaveCount(1);
    await expect(row).toBeVisible();
    await expect(page.getByLabel("Roster summary")).toContainText(
      "Total recruits2",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByLabel("Commitment").selectOption("");
    await page.getByLabel("Sort by").selectOption("Newest");
  }
  await row.getByText("Forms and contact").click();
  await row.getByLabel("CDF").click();
  await expect(row).toContainText("25%");
  page.once("dialog", (dialog) => dialog.dismiss());
  await row.getByText("Delete player").click();
  await expect(rows).toHaveCount(2);
  page.once("dialog", (dialog) => dialog.accept());
  await row.getByText("Delete player").click();
  await expect(rows).toHaveCount(1);
  await page.reload();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText("Zulu");
});
