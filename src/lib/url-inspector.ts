import dns from "node:dns/promises";
import net from "node:net";
import { HYDERABAD_LOCALITIES, type WebsiteInspection } from "./types";

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MB cap
const FETCH_TIMEOUT_MS = 8000;

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata",
]);

const EXTRA_LOCAL_TERMS = ["Hyderabad", "Telangana", "Secunderabad", "Hitech City"];

export function isPrivateIpAddress(ip: string): boolean {
  const normalized = ip.trim().toLowerCase().replace(/^\[|\]$/g, "");

  if (net.isIPv4(normalized)) {
    const parts = normalized.split(".").map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }

  if (net.isIPv6(normalized)) {
    if (normalized === "::1" || normalized === "::") return true;
    if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
    if (normalized.startsWith("fe80:")) return true;
    if (normalized.startsWith("::ffff:")) {
      const mapped = normalized.slice(7);
      if (net.isIPv4(mapped)) return isPrivateIpAddress(mapped);
    }
    return false;
  }

  return false;
}

export function validatePublicHttpUrl(
  rawUrl: string
): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "Website URL cannot be empty." };
  }

  // Block explicit dangerous schemes before normalization
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { ok: false, error: "Only public HTTP or HTTPS websites can be inspected." };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: "Please enter a valid domain name or URL." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "Only HTTP and HTTPS protocols are supported." };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !hostname ||
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    return { ok: false, error: "Private or local hostnames are restricted." };
  }

  if (net.isIP(hostname) && isPrivateIpAddress(hostname)) {
    return { ok: false, error: "Private IP addresses are restricted." };
  }

  if (!net.isIP(hostname) && !hostname.includes(".")) {
    return { ok: false, error: "Please enter a complete public domain (e.g., example.com)." };
  }

  return { ok: true, url: parsed };
}

function stripTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function parseHtmlSignals(
  html: string,
  requestedUrl: string,
  finalUrl: string,
  statusCode: number,
  responseTimeMs: number
): WebsiteInspection {
  const httpsEnabled = finalUrl.startsWith("https://");

  const hasMobileViewport =
    /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(html) ||
    /<meta\b[^>]*content=["'][^"']*width=device-width[^"']*["'][^>]*>/i.test(html);

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : undefined;
  const titleLength = title ? title.length : 0;

  const metaDescMatch =
    html.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ??
    html.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const metaDesc = metaDescMatch ? metaDescMatch[1].trim() : "";

  const hasH1 = /<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html);
  const hasClickToCall = /href=["']tel:/i.test(html);
  const hasWhatsAppLink = /(wa\.me|api\.whatsapp\.com|whatsapp:\/\/)/i.test(html);

  const hasLocalBusinessSchema =
    /application\/ld\+json/i.test(html) &&
    /(LocalBusiness|Organization|Restaurant|Dentist|Store|MedicalClinic|ProfessionalService)/i.test(
      html
    );

  const hasOpenGraph = /property=["']og:(title|description|image)["']/i.test(html);

  const lowerHtml = html.toLowerCase();
  const localityTerms = Array.from(new Set([...EXTRA_LOCAL_TERMS, ...HYDERABAD_LOCALITIES]));
  const detectedLocalityMentions = localityTerms.filter((term) =>
    lowerHtml.includes(term.toLowerCase())
  );

  const socialPatterns: Array<[string, RegExp]> = [
    ["Instagram", /instagram\.com\//i],
    ["Facebook", /facebook\.com\//i],
    ["LinkedIn", /linkedin\.com\//i],
    ["YouTube", /(youtube\.com\/|youtu\.be\/)/i],
    ["X / Twitter", /(twitter\.com\/|x\.com\/)/i],
  ];
  const detectedSocialLinks = socialPatterns
    .filter(([, regex]) => regex.test(html))
    .map(([name]) => name);

  return {
    requestedUrl,
    finalUrl,
    reachable: statusCode >= 200 && statusCode < 400,
    statusCode,
    responseTimeMs,
    httpsEnabled,
    hasMobileViewport,
    title,
    titleLength,
    hasMetaDescription: metaDesc.length > 0,
    metaDescriptionLength: metaDesc.length,
    hasH1,
    hasClickToCall,
    hasWhatsAppLink,
    hasLocalBusinessSchema,
    hasOpenGraph,
    detectedLocalityMentions,
    detectedSocialLinks,
    errorReason:
      statusCode >= 400 ? `Website returned HTTP status ${statusCode}.` : undefined,
  };
}

function createUnreachableResult(
  requestedUrl: string,
  errorReason: string
): WebsiteInspection {
  return {
    requestedUrl,
    reachable: false,
    httpsEnabled: requestedUrl.startsWith("https://"),
    hasMobileViewport: false,
    titleLength: 0,
    hasMetaDescription: false,
    metaDescriptionLength: 0,
    hasH1: false,
    hasClickToCall: false,
    hasWhatsAppLink: false,
    hasLocalBusinessSchema: false,
    hasOpenGraph: false,
    detectedLocalityMentions: [],
    detectedSocialLinks: [],
    errorReason,
  };
}

async function defaultResolveHostIps(hostname: string): Promise<string[]> {
  if (net.isIP(hostname)) return [hostname];
  const records = await dns.lookup(hostname, { all: true });
  return records.map((r) => r.address);
}

async function readBoundedText(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) {
    return await response.text();
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      chunks.push(value.subarray(0, Math.max(0, value.byteLength - (total - maxBytes))));
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(
    Buffer.concat(chunks.map((c) => Buffer.from(c)))
  );
}

export interface InspectOptions {
  fetchImpl?: typeof fetch;
  resolveHostIps?: (hostname: string) => Promise<string[]>;
}

export async function inspectLiveWebsite(
  rawUrl: string,
  options: InspectOptions = {}
): Promise<WebsiteInspection> {
  const validated = validatePublicHttpUrl(rawUrl);
  if (!validated.ok) {
    return createUnreachableResult(rawUrl, validated.error);
  }

  const resolveHostIps = options.resolveHostIps ?? defaultResolveHostIps;
  const fetchImpl = options.fetchImpl ?? fetch;

  try {
    const ips = await resolveHostIps(validated.url.hostname);
    if (ips.length === 0 || ips.some((ip) => isPrivateIpAddress(ip))) {
      return createUnreachableResult(
        validated.url.href,
        "Resolved IP address is private or restricted."
      );
    }
  } catch {
    return createUnreachableResult(
      validated.url.href,
      "Could not resolve domain name. Check spelling or DNS."
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const start = Date.now();

  try {
    const response = await fetchImpl(validated.url.href, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "HydPresenceAuditBot/1.0 (+Academic-BCA-Project)",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
      },
    });

    const elapsedMs = Date.now() - start;
    const finalUrl = response.url || validated.url.href;

    const finalCheck = validatePublicHttpUrl(finalUrl);
    if (!finalCheck.ok) {
      return createUnreachableResult(
        validated.url.href,
        "Website redirected to a restricted or non-public address."
      );
    }

    const html = await readBoundedText(response, MAX_RESPONSE_BYTES);
    return parseHtmlSignals(html, validated.url.href, finalUrl, response.status, elapsedMs);
  } catch (error) {
    const isAbort = error instanceof Error && error.name === "AbortError";
    return createUnreachableResult(
      validated.url.href,
      isAbort
        ? "Website took longer than 8 seconds to respond."
        : "Website could not be reached (connection refused, TLS error, or offline)."
    );
  } finally {
    clearTimeout(timeout);
  }
}
