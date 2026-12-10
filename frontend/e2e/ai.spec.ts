/**
 * AI writing in Post Studio, with the practice writer (AI_PRACTICE_MODE in
 * the browser-test API: placeholder text, no key, no cost): write, rewrite
 * and hashtags go into the editor, and saving marks the post AI-assisted.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { newAccount, newBrandAndPost, open, setFeature, setGlobalFeature, signIn, watchErrors } from "./helpers";

const AI = ["ai_captions", "max_ai_tokens_per_month"];

test("write, rewrite and hashtags go into the editor; the saved post is AI-assisted", async ({ page, request }) => {
  test.skip(test.info().project.name !== "chrome", "Turns AI on for the whole test platform: runs in chrome only.");
  const errors = watchErrors(page);
  const a = await newAccount(request, "Asha Writes");
  const { brandId } = await newBrandAndPost(request, a);
  for (const key of AI) {
    setGlobalFeature(key, "on");
    setFeature(a.workspaceId, key, "on");
  }
  try {
    await signIn(page, a);
    await open(page, `/posts/new?brand=${brandId}`);

    // Write: three options from a brief; the second goes into the caption.
    await page.getByRole("button", { name: "Write with AI" }).click();
    const write = page.getByRole("dialog", { name: "Write with AI" });
    await write.getByLabel("What’s the post about?").fill("Diwali offer on cakes, ends Sunday");
    await write.getByRole("button", { name: "Write three options" }).click();
    await expect(write.getByText("[Practice option 1] Diwali offer on cakes, ends Sunday")).toBeVisible();
    await expect(write.getByText(/sent to our AI provider/)).toBeVisible();
    const axe = await new AxeBuilder({ page }).include('[role="dialog"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id), "accessibility").toEqual([]);
    await write.getByRole("button", { name: "Use option 2" }).click();
    await expect(write).toHaveCount(0);
    await expect(page.locator("#caption")).toHaveValue("[Practice option 2] Diwali offer on cakes, ends Sunday");
    await expect(page.locator("#cta")).toHaveValue("Find out more");
    // The draft saves itself with the suggestion: the post is marked.
    await expect(page.getByText("AI-assisted", { exact: true })).toBeVisible();

    // Rewrite: shorter.
    await page.getByRole("button", { name: "Rewrite" }).click();
    await page.getByRole("menuitem", { name: "Shorter" }).click();
    const rewrite = page.getByRole("dialog", { name: /Rewrite: shorter/ });
    await rewrite.getByRole("button", { name: "Use option 1" }).click();
    await expect(page.locator("#caption")).toHaveValue(/^\[Practice rewrite 1\] /);

    // Hashtags: suggestions not on the post yet, all added.
    const count = page.getByText(/^\d+ of 30$/);
    const before = Number((await count.textContent())!.split(" ")[0]);
    await page.getByRole("button", { name: "Suggest hashtags" }).click();
    const tags = page.getByRole("dialog", { name: "Suggest hashtags" });
    await tags.getByRole("button", { name: "Select all" }).click();
    await tags.getByRole("button", { name: /^Add \d+ hashtags?$/ }).click();
    await expect(tags).toHaveCount(0);
    await expect.poll(async () => Number((await count.textContent())!.split(" ")[0])).toBeGreaterThan(before);
    expect(errors, "script errors").toEqual([]);
  } finally {
    for (const key of AI) setGlobalFeature(key, "off");
  }
});

test("without AI in the plan there are no AI buttons", async ({ page, request }) => {
  const a = await newAccount(request, "No AI");
  const { brandId } = await newBrandAndPost(request, a);
  setFeature(a.workspaceId, "ai_captions", "off");
  await signIn(page, a);
  await open(page, `/posts/new?brand=${brandId}`);
  await expect(page.getByRole("heading", { name: "Caption" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Write with AI" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Suggest hashtags" })).toHaveCount(0);
});
