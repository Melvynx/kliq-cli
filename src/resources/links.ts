import { Command } from "commander";
import { client } from "../lib/client.js";
import { handleError } from "../lib/errors.js";
import { output } from "../lib/output.js";
import { optionalBody, pageParams, type OutputOpts, type PageOpts } from "./shared.js";

interface ParentOpts extends OutputOpts {
  domainId: string;
  slug: string;
  name: string;
  destinationUrl: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  idempotencyKey: string;
}

interface LinkUpdateOpts extends OutputOpts {
  slug?: string;
  name?: string;
  destinationUrl?: string;
  context?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
}

interface SublinkOpts extends LinkUpdateOpts {
  slug: string;
  name: string;
  idempotencyKey: string;
}

export const linksResource = new Command("links").description(
  "Manage canonical parent links and placement sublinks",
);

linksResource
  .command("list")
  .description("List parent links")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli links list --limit 50 --json")
  .action(async (opts: PageOpts) => {
    try {
      output(await client.get("/links", pageParams(opts)), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

linksResource
  .command("get <link-id>")
  .description("Get a parent link or sublink")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli links get <link-id> --json")
  .action(async (linkId: string, opts: OutputOpts) => {
    try {
      output(await client.get(`/links/${encodeURIComponent(linkId)}`), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

linksResource
  .command("create")
  .description("Create a canonical parent link idempotently")
  .requiredOption("--domain-id <id>", "Short-link domain ID")
  .requiredOption("--slug <slug>", "Short URL slug")
  .requiredOption("--name <name>", "Internal link name")
  .requiredOption("--destination-url <url>", "Canonical destination URL")
  .requiredOption("--idempotency-key <key>", "Stable business identifier for safe retries")
  .option("--title <title>", "Social preview title")
  .option("--description <description>", "Social preview description")
  .option("--image-url <url>", "Social preview image URL")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli links create --domain-id <id> --slug launch --name Launch --destination-url https://example.com --idempotency-key parent-launch-v1 --json")
  .action(async (opts: ParentOpts) => {
    try {
      output(
        await client.post(
          "/links",
          optionalBody([
            ["domainId", opts.domainId],
            ["slug", opts.slug],
            ["name", opts.name],
            ["destinationUrl", opts.destinationUrl],
            ["title", opts.title],
            ["description", opts.description],
            ["imageUrl", opts.imageUrl],
            ["idempotencyKey", opts.idempotencyKey],
          ]),
        ),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

linksResource
  .command("update <link-id>")
  .description("Update a parent link or sublink")
  .option("--slug <slug>", "New slug")
  .option("--name <name>", "New internal name")
  .option("--destination-url <url>", "New parent destination URL")
  .option("--context <context>", "New sublink placement context")
  .option("--title <title>", "New social preview title")
  .option("--description <description>", "New social preview description")
  .option("--image-url <url>", "New social preview image URL")
  .option("--utm-source <value>", "UTM source")
  .option("--utm-medium <value>", "UTM medium")
  .option("--utm-campaign <value>", "UTM campaign")
  .option("--utm-term <value>", "UTM term")
  .option("--utm-content <value>", "UTM content")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli links update <link-id> --name 'Updated name' --json")
  .action(async (linkId: string, opts: LinkUpdateOpts) => {
    try {
      output(await client.patch(`/links/${encodeURIComponent(linkId)}`, linkBody(opts)), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

linksResource
  .command("archive <link-id>")
  .description("Archive a link without deleting its history")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli links archive <link-id> --json")
  .action(async (linkId: string, opts: OutputOpts) => {
    try {
      output(await client.delete(`/links/${encodeURIComponent(linkId)}`), opts);
    } catch (error) {
      handleError(error, opts.json);
    }
  });

linksResource
  .command("sublinks <parent-id>")
  .description("List a parent link's sublinks")
  .option("--cursor <cursor>", "Opaque pagination cursor")
  .option("--limit <n>", "Maximum results from 1 to 100", "50")
  .option("--json", "Output as JSON")
  .option("--format <fmt>", "Output format: text, json, csv, yaml")
  .addHelpText("after", "\nExample:\n  kliq-cli links sublinks <parent-id> --limit 50 --json")
  .action(async (parentId: string, opts: PageOpts) => {
    try {
      output(
        await client.get(`/links/${encodeURIComponent(parentId)}/sublinks`, pageParams(opts)),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

linksResource
  .command("create-sublink <parent-id>")
  .description("Create a placement sublink idempotently")
  .requiredOption("--slug <slug>", "Short URL slug")
  .requiredOption("--name <name>", "Internal sublink name")
  .requiredOption("--idempotency-key <key>", "Stable business identifier for safe retries")
  .option("--context <context>", "Placement context")
  .option("--utm-source <value>", "UTM source")
  .option("--utm-medium <value>", "UTM medium")
  .option("--utm-campaign <value>", "UTM campaign")
  .option("--utm-term <value>", "UTM term")
  .option("--utm-content <value>", "UTM content")
  .option("--json", "Output as JSON")
  .addHelpText("after", "\nExample:\n  kliq-cli links create-sublink <parent-id> --slug launch-youtube --name YouTube --utm-source youtube --utm-medium video --idempotency-key launch-youtube-v1 --json")
  .action(async (parentId: string, opts: SublinkOpts) => {
    try {
      output(
        await client.post(
          `/links/${encodeURIComponent(parentId)}/sublinks`,
          optionalBody([
            ["slug", opts.slug],
            ["name", opts.name],
            ["context", opts.context],
            ["utmSource", opts.utmSource],
            ["utmMedium", opts.utmMedium],
            ["utmCampaign", opts.utmCampaign],
            ["utmTerm", opts.utmTerm],
            ["utmContent", opts.utmContent],
            ["idempotencyKey", opts.idempotencyKey],
          ]),
        ),
        opts,
      );
    } catch (error) {
      handleError(error, opts.json);
    }
  });

function linkBody(opts: LinkUpdateOpts): Record<string, unknown> {
  return optionalBody([
    ["slug", opts.slug],
    ["name", opts.name],
    ["destinationUrl", opts.destinationUrl],
    ["context", opts.context],
    ["title", opts.title],
    ["description", opts.description],
    ["imageUrl", opts.imageUrl],
    ["utmSource", opts.utmSource],
    ["utmMedium", opts.utmMedium],
    ["utmCampaign", opts.utmCampaign],
    ["utmTerm", opts.utmTerm],
    ["utmContent", opts.utmContent],
  ]);
}
