import { Command } from "commander";
import { client } from "../lib/client.js";
import { handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import type { OutputOpts } from "./shared.js";

interface AnalyticsOpts extends OutputOpts {
  from?: string;
  to?: string;
}

function analyticsParams(opts: AnalyticsOpts): Record<string, string> {
  return {
    ...(opts.from && { dateFrom: opts.from }),
    ...(opts.to && { dateTo: opts.to }),
  };
}

function addDateOptions(command: Command): Command {
  return command
    .option("--from <YYYY-MM-DD>", "First inclusive UTC day")
    .option("--to <YYYY-MM-DD>", "Last inclusive UTC day; maximum range is 367 days")
    .option("--json", "Output as JSON")
    .option("--format <fmt>", "Output format: text, json, csv, yaml");
}

export const analyticsResource = new Command("analytics").description(
  "Read live Kliq attribution analytics separately from imported history",
);

addDateOptions(analyticsResource.command("organization").description("Get organization analytics"))
  .addHelpText("after", "\nExample:\n  kliq-cli analytics organization --from 2026-08-01 --to 2026-08-08 --json")
  .action(async (opts: AnalyticsOpts) => {
    try {
      output(await client.get("/analytics", analyticsParams(opts)), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

addDateOptions(analyticsResource.command("link <link-id>").description("Get parent and sublink analytics"))
  .addHelpText("after", "\nExample:\n  kliq-cli analytics link <link-id> --from 2026-08-01 --to 2026-08-08 --json")
  .action(async (linkId: string, opts: AnalyticsOpts) => {
    try {
      output(
        await client.get(`/links/${encodeURIComponent(linkId)}/analytics`, analyticsParams(opts)),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

interface SalesOpts extends AnalyticsOpts {
  product?: string;
}

addDateOptions(
  analyticsResource
    .command("sales")
    .description("Sales and revenue per link, optionally for one product, with unattributed sales"),
)
  .option("--product <item-slug>", "Only this product (metadata.itemSlug, e.g. cerveau-ia)")
  .addHelpText(
    "after",
    "\nExample:\n  kliq-cli analytics sales --from 2026-11-01 --to 2026-11-30 --product cerveau-ia --json",
  )
  .action(async (opts: SalesOpts) => {
    try {
      output(
        await client.get("/analytics/sales", {
          ...analyticsParams(opts),
          ...(opts.product && { itemSlug: opts.product }),
        }),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });
