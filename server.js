import { prepare } from "./src/mtf.js";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { scenario, normalize, settle, atr, H } from "./src/engine.js";
const db = new DatabaseSync("daily.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS runs_mtf(day TEXT,player TEXT,points INTEGER,PRIMARY KEY(day,player))",
);
const page = readFileSync("dist/index.html");
createServer(async (req, res) => {
  const day = new Date().toISOString().slice(0, 10);
  if (req.url === "/" && req.method === "GET") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(page);
  }
  if (req.url !== "/daily") {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "POST") {
      if (req.headers["content-type"] !== "application/json") throw Error();
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 8000) throw Error();
      }
      const { date, player, picks } = JSON.parse(body);
      if (
        date !== day ||
        typeof player !== "string" ||
        !/^Pilot-[a-z0-9]{8}$/.test(player) ||
        !Array.isArray(picks) ||
        picks.length !== 3
      )
        throw Error();
      let points = 0,
        streak = 0;
      picks.forEach((p, i) => {
        const minutes = normalize(scenario(day + "-" + i)),
          a = prepare(minutes, 15).past,
          v = atr(a);
        const { sl, tp, side, path, lev } = p;
        if (
          ![1, -1].includes(side) ||
          !Number.isInteger(lev) ||
          lev < 1 ||
          lev > 10 ||
          ![sl, tp].every(Number.isFinite) ||
          !Array.isArray(path) ||
          ![0, H].includes(path.length) ||
          path.some((x) => !Number.isFinite(x) || x <= 0)
        )
          throw Error();
        for (const d of [(100 - sl) * side, (tp - 100) * side])
          if (d < 0.25 * v - 1e-8 || d > 6 * v + 1e-8) throw Error();
        const r = settle(minutes, p, streak);
        points += r.points;
        streak = r.win ? streak + 1 : 0;
      });
      db.prepare("INSERT OR IGNORE INTO runs_mtf VALUES (?,?,?)").run(
        day,
        player,
        points,
      );
    } else if (req.method !== "GET") throw Error();
    res.end(
      JSON.stringify(
        db
          .prepare(
            "SELECT player,points FROM runs_mtf WHERE day=? ORDER BY points DESC, rowid LIMIT 100",
          )
          .all(day),
      ),
    );
  } catch {
    res.writeHead(400);
    res.end("{}");
  }
}).listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || "127.0.0.1",
  () => console.log("ChartQuest on port " + (process.env.PORT || 3000)),
);
