# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: my-tests.spec.js >> R1: disables checkout for seven tickets
- Location: tests/my-tests.spec.js:24:1

# Error details

```
Error: expect(locator).toBeDisabled() failed

Locator:  getByRole('button', { name: 'Checkout' })
Expected: disabled
Received: enabled
Timeout:  5000ms

Call log:
  - Expect "toBeDisabled" getByRole('button', { name: 'Checkout' }) with timeout 5000ms
  - waiting for getByRole('button', { name: 'Checkout' })
    14 × locator resolved to <button type="submit" id="checkout" class="primary">Checkout</button>
       - unexpected value "enabled"

```

```yaml
- button "Checkout"
```

# Test source

```ts
  1   | // Browser tests for the Campus Tickets rules in SPEC.md.
  2   | const { test, expect } = require("@playwright/test");
  3   | 
  4   | test("R2: charges $7.50 in service fees for three tickets", async ({ page }) => {
  5   |   await page.goto("/");
  6   | 
  7   |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  8   |   await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("3");
  9   |   await page.getByLabel("Email").fill("sam@campus");
  10  |   await page.getByRole("button", { name: "Checkout" }).click();
  11  | 
  12  |   await expect(page.getByTestId("fees")).toHaveText("$7.50");
  13  | });
  14  | 
  15  | test("R1: shows the quantity limit error for seven tickets", async ({ page }) => {
  16  |   await page.goto("/");
  17  | 
  18  |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  19  |   await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("7");
  20  | 
  21  |   await expect(page.getByTestId("quantity-error")).toHaveText("Choose between 1 and 6 tickets");
  22  | });
  23  | 
  24  | test("R1: disables checkout for seven tickets", async ({ page }) => {
  25  |   await page.goto("/");
  26  | 
  27  |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  28  |   await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("7");
  29  | 
> 30  |   await expect(page.getByRole("button", { name: "Checkout" })).toBeDisabled();
      |                                                                ^ Error: expect(locator).toBeDisabled() failed
  31  | });
  32  | 
  33  | test("R1: shows the remaining seats when the requested quantity exceeds availability", async ({ page }) => {
  34  |   await page.goto("/");
  35  | 
  36  |   // Build the availability message from the event's displayed seat count.
  37  |   const seatsText = await page.getByTestId("seats-jazz").innerText();
  38  |   const expectedMessage = `Only ${seatsText.trim()}`;
  39  | 
  40  |   await page.getByRole("button", { name: "Buy: Campus Jazz Ensemble" }).click();
  41  |   await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("6");
  42  | 
  43  |   await expect(page.getByTestId("quantity-error")).toHaveText(expectedMessage);
  44  | });
  45  | 
  46  | test("R3: applies a 10% discount to the ticket subtotal", async ({ page }) => {
  47  |   await page.goto("/");
  48  | 
  49  |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  50  | 
  51  |   // Calculate 10% of the ticket subtotal and format it as currency.
  52  |   const subtotal = await page.getByTestId("subtotal").innerText();
  53  |   const subtotalAmount = Number(subtotal.replace("$", "").trim());
  54  |   const expectedMessage = `−$${(subtotalAmount * 0.1).toFixed(2)}`;
  55  |   await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENT10");
  56  |   await page.getByRole("button", { name: "Apply" }).click();
  57  | 
  58  |   await expect(page.getByTestId("discount")).toHaveText(expectedMessage);
  59  | });
  60  | 
  61  | test("R3: shows an error when STUDENT10 is applied again", async ({ page }) => {
  62  |   await page.goto("/");
  63  | 
  64  |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  65  | 
  66  |   // Calculate 10% of the ticket subtotal and format it as currency.
  67  |   const subtotal = await page.getByTestId("subtotal").innerText();
  68  |   const subtotalAmount = Number(subtotal.replace("$", "").trim());
  69  |   const expectedMessage = `−$${(subtotalAmount * 0.1).toFixed(2)}`;
  70  |   await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENT10");
  71  |   await page.getByRole("button", { name: "Apply" }).click();
  72  | 
  73  |   // Apply the same code again within this order.
  74  |   await page.getByRole("button", { name: "Apply" }).click();
  75  | 
  76  |   await expect(page.getByTestId("code-message")).toHaveText("Code already applied");
  77  | });
  78  | 
  79  | test("R3: keeps the discount unchanged when STUDENT10 is applied again", async ({ page }) => {
  80  |   await page.goto("/");
  81  | 
  82  |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  83  | 
  84  |   // Calculate 10% of the ticket subtotal and format it as currency.
  85  |   const subtotal = await page.getByTestId("subtotal").innerText();
  86  |   const subtotalAmount = Number(subtotal.replace("$", "").trim());
  87  |   const expectedMessage = `−$${(subtotalAmount * 0.1).toFixed(2)}`;
  88  |   await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENT10");
  89  |   await page.getByRole("button", { name: "Apply" }).click();
  90  | 
  91  |   // Apply the same code again within this order.
  92  |   await page.getByRole("button", { name: "Apply" }).click();
  93  | 
  94  |   await expect(page.getByTestId("discount")).toHaveText(expectedMessage);
  95  | });
  96  | 
  97  | test("R3: rejects an unrecognized discount code", async ({ page }) => {
  98  |   await page.goto("/");
  99  | 
  100 |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  101 |   await page.getByRole("textbox", { name: "Discount code" }).fill("STUDENTxx");
  102 |   await page.getByRole("button", { name: "Apply" }).click();
  103 | 
  104 |   await expect(page.getByTestId("code-message")).toHaveText("Code not recognized");
  105 | });
  106 | 
  107 | test("R5: shows the sold-out status and disables the Buy button", async ({ page }) => {
  108 |   await page.goto("/");
  109 | 
  110 |   await page.getByRole("button", { name: "Buy: Spring Fling Headliner" });
  111 |   await page.getByText("Sold out");
  112 | 
  113 |   await expect(page.getByText("Sold out")).toHaveText("Sold out");
  114 | 
  115 |   await expect(page.getByRole("button", { name: "Buy: Spring Fling Headliner" })).toBeDisabled();
  116 | });
  117 | 
  118 | test("R7: displays an order number beginning with TIX- after checkout", async ({ page }) => {
  119 |   await page.goto("/");
  120 | 
  121 |   await page.getByRole("button", { name: "Buy: Indie Night at The Commons" }).click();
  122 |   await page.getByRole("spinbutton", { name: "Number of tickets" }).fill("5");
  123 |   await page.getByLabel("Email").fill("sam@campus.com");
  124 |   await page.getByRole("button", { name: "Checkout" }).click();
  125 |   await page.getByText("Order number: TIX-");
  126 | 
  127 |   await expect(page.getByText("Order number: TIX-")).toHaveText(/^Order number: TIX-/);
  128 | });
  129 | 
  130 | test("R7: reduces remaining seats by the quantity purchased", async ({ page }) => {
```