import { CliError } from "../lib/errors.js";

export interface OutputOpts {
  json?: boolean;
  format?: string;
}

export interface PageOpts extends OutputOpts {
  cursor?: string;
  limit?: string;
}

export function pageParams(opts: PageOpts): Record<string, string> {
  return {
    ...(opts.cursor && { cursor: opts.cursor }),
    ...(opts.limit && { limit: opts.limit }),
  };
}

export function optionalBody(entries: Array<[string, unknown]>): Record<string, unknown> {
  return Object.fromEntries(entries.filter(([, value]) => value !== undefined));
}

export function parseBoolean(value: string, flag: string): boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  throw new CliError(2, `${flag} must be true or false`);
}

export function parseInteger(value: string, flag: string): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throw new CliError(2, `${flag} must be an integer`);
  }
  return parsed;
}

export function parseObject(value: string, flag: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
      throw new Error("expected an object");
    }
    return parsed as Record<string, unknown>;
  } catch (error) {
    const message = error instanceof Error ? error.message : "invalid JSON";
    throw new CliError(2, `${flag} must be a JSON object: ${message}`);
  }
}
