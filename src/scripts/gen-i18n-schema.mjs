import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";

const input = path.resolve(process.argv[2]);
const relative = path.relative("src/i18n/messages/en", input);
const output = path.join("src/i18n/schema", relative);
const name = path.basename(input, ".json");

mkdirSync(path.dirname(output), { recursive: true });

execSync(
  `npx quicktype --src-lang json --lang schema --no-maps --no-enums --no-date-times --top-level "${name}" --out "${output}" "${input}"`,
  { stdio: "inherit" },
);
