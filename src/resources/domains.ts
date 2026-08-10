import { Command } from "commander";
import { client } from "../lib/client.js";
import { handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import { optionalBody, pageParams, parseBoolean, type OutputOpts, type PageOpts } from "./shared.js";

interface CreateOpts extends OutputOpts {
  hostname: string;
  primary?: boolean;
  fallbackUrl?: string;
}

interface UpdateOpts extends OutputOpts {
  primary?: string;
  fallbackUrl?: string;
}

export const domainsResource = new Command("domains").description("Manage Kliq short-link domains");

domainsResource
  .command("list")
  .description("List domains")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli domains list --limit 50 --json")
  .action(async (opts: PageOpts) => {
    try {
      output(await client.get("/domains", pageParams(opts)), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

domainsResource
  .command("get <domain-id>")
  .description("Get a domain")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli domains get <domain-id> --json")
  .action(async (domainId: string, opts: OutputOpts) => {
    try {
      output(await client.get(`/domains/${encodeURIComponent(domainId)}`), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

domainsResource
  .command("create")
  .description("Register a short-link domain")
  .requiredOption("--hostname <hostname>", "Domain hostname")
  .option("--primary", "Make this the primary domain")
  .option("--fallback-url <url>", "Fallback URL for unmatched slugs")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli domains create --hostname go.example.com --primary --json")
  .action(async (opts: CreateOpts) => {
    try {
      output(
        await client.post(
          "/domains",
          optionalBody([
            ["hostname", opts.hostname],
            ["isPrimary", opts.primary],
            ["fallbackUrl", opts.fallbackUrl],
          ]),
        ),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

domainsResource
  .command("update <domain-id>")
  .description("Update domain settings")
  .option("--primary <boolean>", "Set primary status: true or false")
  .option("--fallback-url <url>", "Set the fallback URL")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli domains update <domain-id> --primary true --json")
  .action(async (domainId: string, opts: UpdateOpts) => {
    try {
      const body = optionalBody([
        ["isPrimary", opts.primary === undefined ? undefined : parseBoolean(opts.primary, "--primary")],
        ["fallbackUrl", opts.fallbackUrl],
      ]);
      output(await client.patch(`/domains/${encodeURIComponent(domainId)}`, body), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });
