import { Command } from "commander";
import { client } from "../lib/client.js";
import { CliError, handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import { optionalBody, parseInteger, parseObject, type OutputOpts } from "./shared.js";

interface LeadOpts extends OutputOpts {
  externalCustomerId?: string;
  customerEmail?: string;
  customerName?: string;
  clickId?: string;
  eventName?: string;
  metadata?: string;
  idempotencyKey: string;
  occurredAt?: string;
}

interface SaleOpts extends OutputOpts {
  externalCustomerId: string;
  clickId?: string;
  eventName?: string;
  amount: string;
  currency?: string;
  invoiceId?: string;
  metadata?: string;
  idempotencyKey?: string;
  occurredAt?: string;
}

export const trackingResource = new Command("tracking").description(
  "Record server-side leads and sales for Kliq attribution",
);

trackingResource
  .command("lead")
  .description("Bind a click to a customer by user ID, email, or both")
  .requiredOption("--idempotency-key <key>", "Stable business identifier for safe retries")
  .option("--external-customer-id <id>", "Stable external customer ID")
  .option("--customer-email <email>", "Customer email; used as key when no external ID exists")
  .option("--customer-name <name>", "Customer name")
  .option("--click-id <id>", "Kliq click ID")
  .option("--event-name <name>", "Lead event name", "Sign up")
  .option("--metadata <json>", "JSON object with up to 20 scalar properties")
  .option("--occurred-at <ms>", "Unix timestamp in milliseconds")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli tracking lead --external-customer-id user_123 --customer-email user@example.com --click-id <click-id> --idempotency-key signup-user_123 --json")
  .action(async (opts: LeadOpts) => {
    try {
      if (!opts.externalCustomerId && !opts.customerEmail) {
        throw new CliError(2, "Provide --external-customer-id, --customer-email, or both");
      }
      output(
        await client.post(
          "/track/lead",
          optionalBody([
            ["externalCustomerId", opts.externalCustomerId],
            ["customerEmail", opts.customerEmail],
            ["customerName", opts.customerName],
            ["clickId", opts.clickId],
            ["eventName", opts.eventName],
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

trackingResource
  .command("sale")
  .description("Record revenue for a customer previously created by a lead")
  .requiredOption("--external-customer-id <id>", "Stable external customer ID")
  .requiredOption("--amount <minor-units>", "Revenue in integer minor currency units")
  .option("--currency <code>", "Three-letter currency code", "USD")
  .option("--invoice-id <id>", "Invoice ID; also acts as idempotency key")
  .option("--idempotency-key <key>", "Stable business identifier when no invoice ID is available")
  .option("--click-id <id>", "Kliq click ID")
  .option("--event-name <name>", "Sale event name", "Purchase")
  .option("--metadata <json>", "JSON object with up to 20 scalar properties")
  .option("--occurred-at <ms>", "Unix timestamp in milliseconds")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli tracking sale --external-customer-id user_123 --amount 9900 --currency EUR --invoice-id in_123 --json")
  .action(async (opts: SaleOpts) => {
    try {
      if (!opts.invoiceId && !opts.idempotencyKey) {
        throw new CliError(2, "Provide --invoice-id or --idempotency-key to make retries safe");
      }
      output(
        await client.post(
          "/track/sale",
          optionalBody([
            ["externalCustomerId", opts.externalCustomerId],
            ["clickId", opts.clickId],
            ["eventName", opts.eventName],
            ["amount", parseInteger(opts.amount, "--amount")],
            ["currency", opts.currency],
            ["invoiceId", opts.invoiceId],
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
