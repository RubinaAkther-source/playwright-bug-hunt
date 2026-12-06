Campus Tickets bug hunt: a starter for the automated browser testing mission.

Campus Tickets is a small ticket-selling app with five hidden bugs. SPEC.md says how it should
behave. Your goal: write Playwright tests from the spec until the bug bounty shows all 5 bugs caught
and 0 broken tests.

A failing test means you found a bug. A broken test is one that fails even on a correct app,
because it expects something the spec never said. The bounty checks this for you.

Files:
- SPEC.md                 The rules the app must follow (R1 to R7). Your tests check these.
- tests/example.spec.js   One example test for rule R6, with a comment on every line
- tests/my-tests.spec.js  Where you write your own tests
- AGENTS.md, CLAUDE.md    Tell your AI coding agent to coach you instead of writing your tests
- app/                    The app itself. Test it through the browser, like a user would.
- server.js               Runs the app at http://localhost:4747 (npm start)
- playwright.config.js    Playwright settings (starts the app for you when tests run)
- bounty/                 The bug bounty script and scoreboard template
- share/                  Created by the bounty: your scoreboard and Playwright report, ready to publish

Requirements: Node.js 20 or newer. Run these once in this folder:
  npm install
  npx playwright install chromium

Then:
  npm start          open the app in your browser at http://localhost:4747
  npm run watch      watch your tests run slowly in a real browser window
  npm run test:ui    step through your tests in Playwright's UI mode, which opens its own window
  npm test           run all your tests quickly
  npm run bounty     score your tests: bugs caught out of 5, and any broken tests

To share, drag the share folder onto Netlify Drop (https://app.netlify.com/drop).

On Windows: right-click the zip and choose Extract All before you open the folder, and keep it
outside a OneDrive-synced folder if you can, because syncing slows down npm install.

Everything in this app is made up. No real tickets are sold.
