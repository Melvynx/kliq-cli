import { Command } from "commander";
import { client } from "../lib/client.js";
import { handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import { pageParams, type PageOpts } from "./shared.js";

interface CustomerListOpts extends PageOpts {
  linkId?: string;
}

export const customersResource = new Command("customers").description(
  "Inspect attributed customers and their event journeys",
);

customersResource
  .command("list")
  .description("List attributed customers")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--link-id <id>", "Filter by currently attributed link")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli customers list --link-id <link-id> --limit 50 --json")
  .action(async (opts: CustomerListOpts) => {
    try {
      output(
        await client.get("/customers", { ...pageParams(opts), ...(opts.linkId && { linkId: opts.linkId }) }),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

customersResource
  .command("get <external-id>")
  .description("Get a customer and paginated event journey")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum journey events from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli customers get <external-id> --limit 50 --json")
  .action(async (externalId: string, opts: PageOpts) => {
    try {
      output(
        await client.get(`/customers/${encodeURIComponent(externalId)}`, pageParams(opts)),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });
