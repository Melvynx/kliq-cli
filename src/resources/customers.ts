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

interface CustomerLookupOpts {
  file?: string;
  json?: boolean;
  format?: string;
}

const LOOKUP_BATCH_SIZE = 100;

async function readLookupKeys(keys: string[], file?: string) {
  const fromFile = file
    ? (await Bun.file(file).text()).split(/[\s,;]+/)
    : [];
  return [...keys, ...fromFile].map((key) => key.trim()).filter(Boolean);
}

customersResource
  .command("lookup [keys...]")
  .description(
    "Look up customers by email or id (any case), in batches of 100: found or not, and the attributed link",
  )
  .option("--file <path>", "Read keys from a file (one per line, or comma-separated)")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText(
    "after",
    "\nExamples:\n  kliq-cli customers lookup a@example.com B@Example.com --json\n  kliq-cli customers lookup --file buyers.txt --json",
  )
  .action(async (keys: string[], opts: CustomerLookupOpts) => {
    try {
      const all = await readLookupKeys(keys, opts.file);
      if (all.length === 0) throw new Error("Give at least one email or id, or --file");
      const data: unknown[] = [];
      const summary = { requested: 0, found: 0, attributed: 0 };
      for (let i = 0; i < all.length; i += LOOKUP_BATCH_SIZE) {
        const page = (await client.post("/customers/lookup", {
          keys: all.slice(i, i + LOOKUP_BATCH_SIZE),
        })) as {
          data: unknown[];
          summary: typeof summary;
        };
        data.push(...page.data);
        summary.requested += page.summary.requested;
        summary.found += page.summary.found;
        summary.attributed += page.summary.attributed;
      }
      output({ data, summary }, opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });
