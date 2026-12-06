// Browser tests for the Campus Tickets rules in SPEC.md.
// test defines a scenario; expect checks its results.
// Each test receives a fresh page. Await actions and assertions before continuing.
const { test, expect } = require("@playwright/test");

test("R2: charges $7.50 in service fees for three tickets", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("3");
  await page.getByLabel("Email").fill("sam@campus");
  await page.getByRole("button", { name: "Checkout" }).click();

  // Check the exact fee text: three tickets at $2.50 each.
  await expect(page.getByTestId("fees")).toHaveText("$7.50");
});

test("R1: shows the quantity limit error for seven tickets", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  // Enter a quantity above the six-ticket limit.
  await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("7");

  // Match the validation message required by R1.
  await expect(page.getByTestId("quantity-error")).toHaveText("Choose between 1 and 6 tickets");
});

test("R1: disables checkout for seven tickets", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  // Enter a quantity above the six-ticket limit.
  await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("7");

  // Check the button state without clicking it.
  await expect(page.getByRole("button", { name: "Checkout" })).toBeDisabled();
});

test("R1: shows the remaining seats when the requested quantity exceeds availability", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  // Build the availability message from the event's displayed seat count.
  const seatsText = await page.getByTestId("seats-jazz").innerText();
  const expectedMessage = `Only ${seatsText.trim()}`;

  await page.getByRole("button", { name: "Buy: Campus Jazz Ensemble" }).click();
  // Request six tickets for the event whose initial availability is five.
  await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("6");

  await expect(page.getByTestId("quantity-error")).toHaveText(expectedMessage);
});

test("R3: applies a 10% discount to the ticket subtotal", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();

  // Calculate 10% of the ticket subtotal and format it as currency.
  const subtotal = await page.getByTestId("subtotal").innerText();
  // Remove the currency symbol before converting the displayed text to a number.
  const subtotalAmount = Number(subtotal.replace("$", "").trim());
  // Keep two decimal places and the displayed minus sign for an exact text match.
  const expectedMessage = `−$${(subtotalAmount * 0.1).toFixed(2)}`;
  // Enter the valid student code before applying it.
  await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENT10");
  await page.getByRole("button", { name: "Apply" }).click();

  await expect(page.getByTestId("discount")).toHaveText(expectedMessage);
});

test("R3: shows an error when STUDENT10 is applied again", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();

  // Calculate 10% of the ticket subtotal and format it as currency.
  const subtotal = await page.getByTestId("subtotal").innerText();
  // Remove the currency symbol before converting the displayed text to a number.
  const subtotalAmount = Number(subtotal.replace("$", "").trim());
  // Keep two decimal places and the displayed minus sign for an exact text match.
  const expectedMessage = `−$${(subtotalAmount * 0.1).toFixed(2)}`;
  // Enter the valid student code before applying it.
  await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENT10");
  await page.getByRole("button", { name: "Apply" }).click();

  // Apply the same code again within this order.
  await page.getByRole("button", { name: "Apply" }).click();

  // Verify the message for a second application of the same code.
  await expect(page.getByTestId("code-message")).toHaveText("Code already applied");
});

test("R3: keeps the discount unchanged when STUDENT10 is applied again", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();

  // Calculate 10% of the ticket subtotal and format it as currency.
  const subtotal = await page.getByTestId("subtotal").innerText();
  // Remove the currency symbol before converting the displayed text to a number.
  const subtotalAmount = Number(subtotal.replace("$", "").trim());
  // Keep two decimal places and the displayed minus sign for an exact text match.
  const expectedMessage = `−$${(subtotalAmount * 0.1).toFixed(2)}`;
  // Enter the valid student code before applying it.
  await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENT10");
  await page.getByRole("button", { name: "Apply" }).click();

  // Apply the same code again within this order.
  await page.getByRole("button", { name: "Apply" }).click();

  await expect(page.getByTestId("discount")).toHaveText(expectedMessage);
});

test("R3: rejects an unrecognized discount code", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  // Enter an unrecognized code to exercise the rejection message.
  await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENTxx");
  await page.getByRole("button", { name: "Apply" }).click();

  await expect(page.getByTestId("code-message")).toHaveText("Code not recognized");
});

test("R5: shows the sold-out status and disables the Buy button", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Spring Fling Headliner" });
  await page.getByText("Sold out");

  // Check the sold-out text; this locator searches the whole page.
  await expect(page.getByText("Sold out")).toHaveText("Sold out");

  // Verify that this event cannot be ordered through its Buy button.
  await expect(page.getByRole("button", { name: "Buy: Spring Fling Headliner" })).toBeDisabled();
});

test("R7: displays an order number beginning with TIX- after checkout", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("5");
  await page.getByLabel("Email").fill("sam@campus.com");
  await page.getByRole("button", { name: "Checkout" }).click();
  await page.getByText("Order number: TIX-");

  // The regular expression checks the prefix, allowing the generated number to vary.
  await expect(page.getByText("Order number: TIX-")).toHaveText(/^Order number: TIX-/);
});

test("R7: reduces remaining seats by the quantity purchased", async ({ page }) => {
  // Open the events list for this test.
  await page.goto("/");

  // Record availability before purchasing tickets.
  const quantityBought = 2;
  // Extract the leading seat count from text such as "40 seats left".
  const seatsBefore = parseInt(await page.getByTestId("seats-indie").innerText(), 10);

  await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  // Use the same quantity for the purchase and the final comparison; fill expects text.
  await page.getByRole("spinbutton", { name: "Number of tickets" }).fill(String(quantityBought));
  await page.getByLabel("Email").fill("sam@campus.com");
  await page.getByRole("button", { name: "Checkout" }).click();
  // Return through the confirmation page before reading the updated availability.
  await page.getByRole("button", { name: "Back to events" }).click();

  // Compare availability after returning to the events list.
  const seatsAfter = parseInt(await page.getByTestId("seats-indie").innerText(), 10);

  // Check that the count decreased by exactly the number of tickets purchased.
  await expect(seatsAfter).toBe(seatsBefore - quantityBought);
});
