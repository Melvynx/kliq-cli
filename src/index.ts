#!/usr/bin/env bun
import { Command } from "commander";
import { globalFlags } from "./lib/config.js";
import { authCommand } from "./commands/auth.js";
import { accountResource } from "./resources/account.js";
import { analyticsResource } from "./resources/analytics.js";
import { customersResource } from "./resources/customers.js";
import { domainsResource } from "./resources/domains.js";
import { eventsResource } from "./resources/events.js";
import { importsResource } from "./resources/imports.js";
import { linksResource } from "./resources/links.js";
import { trackingResource } from "./resources/tracking.js";

const program = new Command();

program
  .name("kliq-cli")
  .description("Manage Kliq links, attribution, analytics, and imports")
  .version("0.1.0")
  .option("--json", "Output as JSON", false)
  .option("--format <fmt>", "Output format: text, json, csv, yaml", "text")
  .option("--verbose", "Enable debug logging", false)
  .option("--no-color", "Disable colored output")
  .option("--no-header", "Omit table/csv headers (for piping)")
  .hook("preAction", (_thisCmd, actionCmd) => {
    const root = actionCmd.optsWithGlobals();
    globalFlags.json = root.json ?? false;
    globalFlags.format = root.format ?? "text";
    globalFlags.verbose = root.verbose ?? false;
    globalFlags.noColor = root.color === false;
    globalFlags.noHeader = root.header === false;
  });

// Built-in commands
program.addCommand(authCommand);

program.addCommand(accountResource);
program.addCommand(domainsResource);
program.addCommand(linksResource);
program.addCommand(analyticsResource);
program.addCommand(customersResource);
program.addCommand(eventsResource);
program.addCommand(trackingResource);
program.addCommand(importsResource);

program.parse();
