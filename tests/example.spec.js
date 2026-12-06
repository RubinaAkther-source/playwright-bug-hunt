// An example test, so you can see the shape of one. It checks rule R6 from SPEC.md.
// Every test has the same three parts: go to the page, do what a user would do, then check the result.
const { test, expect } = require("@playwright/test");

test("R6: an email without a domain is rejected", async ({ page }) => {
  // 1. Go to the page. "/" means the app's home page, the events list.
  await page.goto("/");

  // 2. Do what a user would do. Each line finds one element on the page with a locator, then acts on it.
  //    getByRole finds a button or link by the name a screen reader would read out.
  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  //    getByLabel finds a form field by the label written next to it.
  await page.getByLabel("Email").fill("sam@campus");
  await page.getByRole("button", { name: "Checkout" }).click();

  // 3. Check the result. Each expect is an assertion: if it isn't true, the test fails.
  //    getByTestId finds an element by its data-testid, a name added to the page just for tests.
  await expect(page.getByTestId("email-error")).toHaveText("Enter a valid email");
  await expect(page.getByTestId("order-number")).toBeHidden();
});
