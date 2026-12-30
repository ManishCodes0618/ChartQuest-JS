import { readFileSync } from "node:fs";
import { parse } from "./src/data.js";
const [file, asset, frame, market] = process.argv.slice(2);
if (!market) throw Error("Usage: node import.js prices.csv XAU/USD 1m Gold");
console.log(
  JSON.stringify(
    parse(readFileSync(file, "utf8"), asset, frame, market),
    null,
    2,
  ),
);
