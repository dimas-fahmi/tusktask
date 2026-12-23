import { execFile } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { promisify } from "node:util";
import Ajv from "ajv";
import chalk from "chalk";
import Table from "cli-table3";
import ora from "ora";

const run = promisify(execFile);

const root = "src/i18n/messages";
const schemaRoot = "src/i18n/schema";

// Each schema job starts its own processes, so keep this limit low
const SCHEMA_CONCURRENCY = Math.min(os.availableParallelism(), 8);
const READ_CONCURRENCY = 32;

const startTime = performance.now();
const rule = chalk.gray("  ───────────────────────────────────────");

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

const listJson = async (dir) =>
  (await readdir(dir, { recursive: true }))
    .filter((file) => file.endsWith(".json"))
    .sort();

// Runs `worker` over `items`, at most `limit` at a time
async function mapLimit(items, limit, worker) {
  const queue = items.values();
  const lane = async () => {
    for (const item of queue) await worker(item);
  };
  await Promise.all(Array.from({ length: limit }, lane));
}

const progress = (done, total) => {
  const filled = total ? Math.round((done / total) * 20) : 20;
  const bar = "█".repeat(filled) + "░".repeat(20 - filled);
  return `${chalk.cyan(bar)} ${chalk.gray(`${done}/${total}`)}`;
};

const errors = [];
const stats = {
  schemasGenerated: 0,
  validFiles: 0,
  invalidFiles: 0,
  missingFiles: 0,
  extraFiles: 0,
};

console.log();
console.log(
  chalk.bold.cyan("  i18n Validation") +
    chalk.gray(" · Schema & Locale Integrity"),
);
console.log(rule);
console.log(chalk.gray(`  Source: ${root}`));
console.log(chalk.gray(`  Schemas: ${schemaRoot}`));
console.log();

const spinner = ora({ color: "cyan" });

// Discovery
spinner.start("Discovering translation files...");

let sources;
let locales;

try {
  sources = await listJson(path.join(root, "en"));
  locales = (await readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && entry.name !== "en")
    .map((entry) => entry.name)
    .sort();
} catch (error) {
  spinner.fail("Failed to discover translation files");
  console.error(chalk.red(error.message));
  process.exit(1);
}

spinner.succeed(
  `Discovered ${chalk.bold(sources.length)} source files across ${chalk.bold(locales.length)} locales`,
);

// Schema generation
const validators = new Map();
spinner.start(`Generating schemas ${progress(0, sources.length)}`);

await mapLimit(sources, SCHEMA_CONCURRENCY, async (file) => {
  try {
    await run(process.execPath, [
      "scripts/gen-i18n-schema.mjs",
      path.join(root, "en", file),
    ]);

    const schema = await readJson(path.join(schemaRoot, file));
    delete schema.$schema; // Ajv does not load quicktype's draft by default

    validators.set(
      file,
      new Ajv({ allErrors: true, strict: false }).compile(schema),
    );
  } catch (error) {
    spinner.fail(`Schema generation or compilation failed: ${file}`);
    console.error(chalk.red(error.stderr || error.message));
    process.exit(1);
  }

  stats.schemasGenerated++;
  spinner.text = `Generating schemas ${progress(stats.schemasGenerated, sources.length)} ${chalk.cyan(file)}`;
});

spinner.succeed(
  `Generated and compiled ${chalk.bold(stats.schemasGenerated)} schemas`,
);

// Locale validation
const jobs = sources.flatMap((file) =>
  locales.map((locale) => ({ file, locale })),
);
let scanned = 0;
spinner.start(`Scanning translations ${progress(0, jobs.length)}`);

await mapLimit(jobs, READ_CONCURRENCY, async ({ file, locale }) => {
  const target = path.join(root, locale, file);
  const validate = validators.get(file);

  try {
    const data = await readJson(target);

    if (validate(data)) {
      stats.validFiles++;
    } else {
      stats.invalidFiles++;

      for (const error of validate.errors ?? []) {
        const extra = error.params?.additionalProperty;
        errors.push({
          file: target,
          type: "Schema mismatch",
          detail: `${error.instancePath || "/"}: ${error.message}${extra ? ` (${extra})` : ""}`,
        });
      }
    }
  } catch (error) {
    const missing = error.code === "ENOENT";
    stats[missing ? "missingFiles" : "invalidFiles"]++;
    errors.push({
      file: target,
      type: missing ? "Missing file" : "Invalid JSON",
      detail: missing ? "Translation file does not exist" : error.message,
    });
  }

  scanned++;
  spinner.text = `Scanning translations ${progress(scanned, jobs.length)} ${chalk.cyan(locale)} ${chalk.gray("→")} ${file}`;
});

spinner.succeed(
  `Scanned ${scanned} files: ${chalk.green(`${stats.validFiles} valid`)} ${chalk.gray("·")} ${chalk.red(`${stats.invalidFiles + stats.missingFiles} problematic`)}`,
);

// Orphaned files
spinner.start("Checking for orphaned translation files...");
const known = new Set(sources);

for (const locale of locales) {
  for (const file of await listJson(path.join(root, locale))) {
    if (known.has(file)) continue;

    stats.extraFiles++;
    errors.push({
      file: path.join(root, locale, file),
      type: "Unexpected file",
      detail: "Translation file does not exist in en",
    });
  }
}

spinner.succeed(
  stats.extraFiles
    ? `Found ${chalk.red(stats.extraFiles)} unexpected translation files`
    : "No orphaned translation files found",
);

// Summary
const duration = ((performance.now() - startTime) / 1000).toFixed(2);
const count = (n) => (n ? chalk.red(n) : chalk.green("0"));

const summary = new Table({
  style: { border: ["gray"] },
  colWidths: [30, 22],
});

summary.push(
  [chalk.gray("Source files"), chalk.bold(sources.length)],
  [chalk.gray("Locales"), chalk.bold(locales.length)],
  [chalk.gray("Schemas generated"), chalk.green(stats.schemasGenerated)],
  [chalk.gray("Locale files checked"), chalk.bold(scanned)],
  [chalk.gray("Valid files"), chalk.green(stats.validFiles)],
  [chalk.gray("Invalid files"), count(stats.invalidFiles)],
  [chalk.gray("Missing files"), count(stats.missingFiles)],
  [chalk.gray("Unexpected files"), count(stats.extraFiles)],
  [chalk.gray("Total issues"), count(errors.length)],
  [chalk.gray("Duration"), chalk.cyan(`${duration}s`)],
);

console.log();
console.log(chalk.bold("  Validation Summary"));
console.log(rule);
console.log(summary.toString());

if (errors.length) {
  // Parallel reads finish in any order, so sort for stable output
  errors.sort((a, b) => a.file.localeCompare(b.file));

  console.log();
  console.log(chalk.bold.red(`  ✖ Found ${errors.length} validation issues`));
  console.log(rule);

  for (const [index, error] of errors.entries()) {
    console.log(`\n  ${chalk.red(`${index + 1}.`)} ${chalk.bold(error.type)}`);
    console.log(`     ${chalk.cyan(error.file)}`);
    console.log(`     ${chalk.gray(error.detail)}`);
  }

  console.log();
  console.log(chalk.red.bold("  Validation failed."));
  console.log();
  process.exitCode = 1;
} else {
  console.log();
  console.log(chalk.green.bold("  ✔ All i18n files match their schemas."));
  console.log();
}
