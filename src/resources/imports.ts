import { readFileSync } from "fs";
import { Command } from "commander";
import { client } from "../lib/client.js";
import { CliError, handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import { pageParams, type OutputOpts, type PageOpts } from "./shared.js";

interface ImportOpts extends OutputOpts {
  source: string;
  domainId: string;
  conflictStrategy: string;
  content?: string;
  file?: string;
}

export const importsResource = new Command("imports").description(
  "Start and inspect idempotent CSV or Dub migration batches",
);

importsResource
  .command("list")
  .description("List import batches")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli imports list --limit 50 --json")
  .action(async (opts: PageOpts) => {
    try {
      output(await client.get("/imports", pageParams(opts)), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

importsResource
  .command("get <import-id>")
  .description("Get an import batch")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli imports get <import-id> --json")
  .action(async (importId: string, opts: OutputOpts) => {
    try {
      output(await client.get(`/imports/${encodeURIComponent(importId)}`), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

importsResource
  .command("items <import-id>")
  .description("List import results and row errors")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli imports items <import-id> --limit 50 --json")
  .action(async (importId: string, opts: PageOpts) => {
    try {
      output(
        await client.get(`/imports/${encodeURIComponent(importId)}/items`, pageParams(opts)),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

importsResource
  .command("create")
  .description("Start a CSV or Dub import")
  .requiredOption("--source <csv|dub>", "Import source")
  .requiredOption("--domain-id <id>", "Destination Kliq domain ID")
  .requiredOption("--conflict-strategy <skip|update>", "How duplicate links are handled")
  .option("--file <path>", "Read UTF-8 CSV content from a file")
  .option("--content <csv>", "Pass UTF-8 CSV content directly")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli imports create --source dub --domain-id <id> --conflict-strategy skip --file dub-export.csv --json")
  .action(async (opts: ImportOpts) => {
    try {
      if (opts.source !== "csv" && opts.source !== "dub") {
        throw new CliError(2, "--source must be csv or dub");
      }
      if (opts.conflictStrategy !== "skip" && opts.conflictStrategy !== "update") {
        throw new CliError(2, "--conflict-strategy must be skip or update");
      }
      if ((opts.file && opts.content) || (!opts.file && !opts.content)) {
        throw new CliError(2, "Provide exactly one of --file or --content");
      }
      const content = opts.file ? readFileSync(opts.file, "utf8") : opts.content;
      output(
        await client.post("/imports", {
          source: opts.source,
          domainId: opts.domainId,
          conflictStrategy: opts.conflictStrategy,
          content,
        }),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });
