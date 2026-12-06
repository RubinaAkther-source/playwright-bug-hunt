# Campus Tickets: product spec

Campus Tickets sells tickets to student concerts. This spec is the source of truth. If the app does something different from what's written here, the app has a bug.

## Events

| Event | Price per ticket | Seats left at start |
|---|---|---|
| Indie Night at The Commons | $18.00 | 40 |
| Campus Jazz Ensemble | $12.00 | 5 |
| Spring Fling Headliner | $35.00 | 0 (sold out) |

## Rules

**R1. Ticket quantity.** An order has between 1 and 6 tickets. Any other number shows the error "Choose between 1 and 6 tickets" and the Checkout button is disabled. An order can't have more tickets than the seats left: asking for more shows "Only N seats left" (N is the number of seats left) and Checkout is disabled.

**R2. Service fee.** Every ticket has a $2.50 service fee. Three tickets means $7.50 in fees.

**R3. Student discount.** The code `STUDENT10` takes 10% off the ticket subtotal. It never applies to fees. A code works once per order: applying it again shows "Code already applied" and the discount stays the same. Any other code shows "Code not recognized".

**R4. Total.** Total = ticket subtotal − discount + fees, shown in dollars to the cent (for example $43.90).

**R5. Sold-out events.** A sold-out event shows "Sold out" and its Buy button is disabled, so nobody can start an order for it.

**R6. Email.** The email must look like `name@domain.tld`. Anything else shows "Enter a valid email" and the order isn't placed.

**R7. Confirmation and seats.** After checkout, the confirmation shows an order number starting with `TIX-`, the event, the quantity and the total. When the buyer goes back to the events list, that event's seats left has gone down by the quantity bought.

## Worked example

Two tickets to Indie Night with `STUDENT10`: subtotal $36.00, discount −$3.60, fees $5.00, total $37.40.
