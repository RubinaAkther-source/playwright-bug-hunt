#!/usr/bin/env node
// The bug bounty: scores your test suite on how many of the five hidden bugs it catches.
// Behind the scenes it checks each bug on its own, so every catch is credited to the right test.
// It also checks your tests against a correct version of the app. A test that fails there is a
// broken test: it expects something the spec never said, so it doesn't count as a catch.
// Usage: npm run bounty
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BUGS = JSON.parse(Buffer.from(fs.readFileSync(path.join(__dirname, "bugs.dat"), "utf8"), "base64").toString());

function startServer(bugs, port) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, ["server.js", "--port", String(port)], {
      cwd: ROOT, env: { ...process.env, BUGS: bugs }, stdio: ["ignore", "pipe", "pipe"],
    });
    p.stdout.on("data", (d) => String(d).includes("running") && resolve(p));
    p.on("error", reject);
    setTimeout(() => reject(new Error("The app server did not start.")), 8000);
  });
}

function runTests(baseUrl, extraEnv = {}, reporter = "json") {
  return new Promise((resolve) => {
    // Runs Playwright with this same Node.js, with no shell, so it works on Mac, Windows and Linux,
    // including folders with spaces in their names.
    let cli;
    try {
      cli = require.resolve("@playwright/test/cli", { paths: [ROOT] });
    } catch {
      console.log("\nPlaywright isn't installed in this folder yet. Run npm install first.");
      process.exit(1);
    }
    const p = spawn(process.execPath, [cli, "test", `--reporter=${reporter}`], {
      cwd: ROOT, env: { ...process.env, BASE_URL: baseUrl, ...extraEnv },
    });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", () => {});
    p.on("close", () => resolve(out));
  });
}

function outcomes(json) {
  const result = {};
  const walk = (suite, prefix) => {
    for (const s of suite.suites || []) walk(s, s.title && !s.title.endsWith(".js") ? `${prefix}${s.title} › ` : prefix);
    for (const spec of suite.specs || []) result[`${prefix}${spec.title}`] = spec.ok;
  };
  try {
    walk(JSON.parse(json), "");
  } catch {
    return null;
  }
  return result;
}

(async () => {
  const runs = [{ key: "clean", bugs: "none" }, ...BUGS.map((b) => ({ key: b.id, bugs: String(b.id) }))];
  const results = {};
  let port = 4410;
  for (const run of runs) {
    process.stdout.write(run.key === "clean" ? "Checking your tests on a correct app… " : `Hunting for hidden bug ${run.key} of ${BUGS.length}… `);
    const server = await startServer(run.bugs, port);
    const json = await runTests(`http://localhost:${port}`);
    server.kill();
    port++;
    const r = outcomes(json);
    if (!r) {
      console.log("\nPlaywright didn't return results. Run npm test once and fix any errors first.");
      process.exit(1);
    }
    results[run.key] = r;
    console.log("done");
  }

  const tests = Object.keys(results.clean);
  const falseAlarms = tests.filter((t) => !results.clean[t]);
  const bugs = BUGS.map((b) => {
    const catchers = tests.filter((t) => results.clean[t] && results[b.id][t] === false);
    return { id: b.id, rule: b.rule, area: b.area, caught: catchers.length > 0, name: catchers.length ? b.name : null, caughtBy: catchers };
  });
  const caught = bugs.filter((b) => b.caught).length;

  // A full run against the app with every bug, saved as an HTML report with videos of each failure.
  process.stdout.write("Recording the full report… ");
  const server = await startServer("all", port);
  const reportDir = path.join(ROOT, "share", "report");
  fs.rmSync(reportDir, { recursive: true, force: true });
  await runTests(`http://localhost:${port}`, {
    PLAYWRIGHT_HTML_REPORT: reportDir, PLAYWRIGHT_HTML_OUTPUT_DIR: reportDir, PLAYWRIGHT_HTML_OPEN: "never", BOUNTY_RECORDING: "1",
  }, "html");
  server.kill();
  console.log("done");

  const summary = { at: new Date().toISOString(), tests: tests.length, caught, total: BUGS.length, falseAlarms, bugs };
  const share = path.join(ROOT, "share");
  fs.mkdirSync(share, { recursive: true });
  const template = fs.readFileSync(path.join(__dirname, "scoreboard.html"), "utf8");
  fs.writeFileSync(path.join(share, "index.html"), template.replace("/*RESULTS*/null", JSON.stringify(summary)));

  console.log(`\nBugs caught: ${caught} of ${BUGS.length}`);
  for (const b of bugs) console.log(`  ${b.caught ? "✔" : "✘"} ${b.rule} ${b.area}${b.caught ? ": caught (" + b.name + ")" : ": still hiding"}`);
  console.log(`Broken tests: ${falseAlarms.length}${falseAlarms.length ? " (these fail even on a correct app, so check what they expect against SPEC.md)" : ""}`);
  for (const t of falseAlarms) console.log(`  ✘ ${t}`);
  console.log("\nOpen share/index.html to see your scoreboard.");
})();
