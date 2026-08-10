import { Command } from "commander";
import { client } from "../lib/client.js";
import { handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import type { OutputOpts } from "./shared.js";

export const accountResource = new Command("account").description(
  "Inspect the organization attached to the API token",
);

accountResource
  .command("get")
  .description("Get the current Kliq organization")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli account get --json")
  .action(async (opts: OutputOpts) => {
    try {
      output(await client.get("/me"), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });
