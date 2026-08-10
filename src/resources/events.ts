import { Command } from "commander";
import { client } from "../lib/client.js";
import { CliError, handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import { optionalBody, pageParams, parseInteger, parseObject, type OutputOpts, type PageOpts } from "./shared.js";

interface EventOpts extends OutputOpts {
  externalCustomerId: string;
  clickId?: string;
  eventName: string;
  kind: string;
  revenueMinor?: string;
  currency?: string;
  metadata?: string;
  idempotencyKey: string;
  occurredAt?: string;
}

export const eventsResource = new Command("events").description(
  "List or ingest trusted server events and conversions",
);

eventsResource
  .command("list")
  .description("List recently received events")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli events list --limit 50 --json")
  .action(async (opts: PageOpts) => {
    try {
      output(await client.get("/events", pageParams(opts)), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

eventsResource
  .command("create")
  .description("Ingest an event or conversion idempotently")
  .requiredOption("--external-customer-id <id>", "Stable external customer ID")
  .requiredOption("--event-name <name>", "Event name")
  .requiredOption("--kind <event|conversion>", "Event kind")
  .requiredOption("--idempotency-key <key>", "Stable business identifier for safe retries")
  .option("--click-id <id>", "Kliq click ID")
  .option("--revenue-minor <amount>", "Revenue in integer minor currency units")
  .option("--currency <code>", "Three-letter currency code")
  .option("--metadata <json>", "JSON object with up to 20 scalar properties")
  .option("--occurred-at <ms>", "Unix timestamp in milliseconds")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli events create --external-customer-id user_123 --event-name subscription.created --kind conversion --revenue-minor 9900 --currency EUR --idempotency-key subscription-sub_123-created --json")
  .action(async (opts: EventOpts) => {
    try {
      if (opts.kind !== "event" && opts.kind !== "conversion") {
        throw new CliError(2, "--kind must be event or conversion");
      }
      output(
        await client.post(
          "/events",
          optionalBody([
            ["externalCustomerId", opts.externalCustomerId],
            ["clickId", opts.clickId],
            ["eventName", opts.eventName],
            ["kind", opts.kind],
            ["revenueMinor", opts.revenueMinor === undefined ? undefined : parseInteger(opts.revenueMinor, "--revenue-minor")],
            ["currency", opts.currency],
            ["metadata", opts.metadata === undefined ? undefined : parseObject(opts.metadata, "--metadata")],
            ["idempotencyKey", opts.idempotencyKey],
            ["occurredAt", opts.occurredAt === undefined ? undefined : parseInteger(opts.occurredAt, "--occurred-at")],
          ]),
        ),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });
