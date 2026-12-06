#!/usr/bin/env node
// Serves the Campus Tickets app. No dependencies.
// Usage: npm start   (or: node server.js --port 4747)
// BUGS=all (default) runs the app with every planted bug. The bounty script uses other settings.
const http = require("http");
const fs = require("fs");
const path = require("path");

const portArg = process.argv.indexOf("--port");
const port = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT || 4747);
const mode = process.env.BUGS || "all";
const bugs = mode === "all" ? [1, 2, 3, 4, 5] : mode === "none" ? [] : mode.split(",").map(Number);

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const root = path.join(__dirname, "app");

http
  .createServer((req, res) => {
    const url = req.url.split("?")[0];
    if (url === "/bugs.js") {
      res.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store" });
      return res.end(`window.__BUGS__ = ${JSON.stringify(bugs)};`);
    }
    const file = path.join(root, url === "/" ? "index.html" : url);
    if (!file.startsWith(root) || !fs.existsSync(file)) {
      res.writeHead(404);
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": types[path.extname(file)] || "text/plain" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, () => console.log(`Campus Tickets running at http://localhost:${port}`));
