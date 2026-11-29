import { describe, expect, it } from "vitest";
import {
  inspectLiveWebsite,
  isPrivateIpAddress,
  parseHtmlSignals,
  validatePublicHttpUrl,
} from "@/lib/url-inspector";

describe("validatePublicHttpUrl (SSRF protection)", () => {
  it("blocks localhost, loopback, link-local, private RFC1918 ranges, and non-HTTP schemes", () => {
    const blockedUrls = [
      "http://localhost:3000",
      "http://127.0.0.1/admin",
      "http://10.0.0.5",
      "http://192.168.1.1",
      "http://172.16.0.10",
      "http://169.254.169.254/latest/meta-data",
      "http://[::1]:8080",
      "file:///etc/hosts",
      "javascript:alert(1)",
      "ftp://example.com",
    ];

    for (const bad of blockedUrls) {
      const result = validatePublicHttpUrl(bad);
      expect(result.ok, `Expected ${bad} to be blocked`).toBe(false);
    }
  });

  it("identifies private IPv4 and IPv6 addresses accurately", () => {
    expect(isPrivateIpAddress("127.0.0.1")).toBe(true);
    expect(isPrivateIpAddress("10.24.0.1")).toBe(true);
    expect(isPrivateIpAddress("192.168.0.1")).toBe(true);
    expect(isPrivateIpAddress("172.20.10.1")).toBe(true);
    expect(isPrivateIpAddress("169.254.169.254")).toBe(true);
    expect(isPrivateIpAddress("::1")).toBe(true);
    expect(isPrivateIpAddress("fc00::1")).toBe(true);
    expect(isPrivateIpAddress("8.8.8.8")).toBe(false);
    expect(isPrivateIpAddress("104.21.44.12")).toBe(false);
  });

  it("normalizes bare domains to https://", () => {
    const res = validatePublicHttpUrl("edonesolution.com");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.url.href).toBe("https://edonesolution.com/");
    }
  });
});

describe("parseHtmlSignals", () => {
  it("extracts technical, contact, local Hyderabad, schema, and social signals from HTML", () => {
    const sampleHtml = `
      <!doctype html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Edone Solutions - Web Design in Mehdipatnam, Hyderabad</title>
          <meta name="description" content="Web design, SEO, and Google Business Profile optimization in Hyderabad, Telangana." />
          <meta property="og:title" content="Edone Solutions Hyderabad" />
          <script type="application/ld+json">
            {"@context":"https://schema.org","@type":"LocalBusiness","name":"Edone Solutions"}
          </script>
        </head>
        <body>
          <h1>Web Design & Digital Growth in Mehdipatnam, Hyderabad</h1>
          <a href="tel:+916309394838">Call Us</a>
          <a href="https://wa.me/916309394838">WhatsApp</a>
          <a href="https://instagram.com/edonesolutions">Instagram</a>
          <a href="https://linkedin.com/company/edonesolutions">LinkedIn</a>
        </body>
      </html>
    `;

    const result = parseHtmlSignals(
      sampleHtml,
      "https://www.edonesolution.com/",
      "https://www.edonesolution.com/",
      200,
      310
    );

    expect(result.reachable).toBe(true);
    expect(result.httpsEnabled).toBe(true);
    expect(result.hasMobileViewport).toBe(true);
    expect(result.titleLength).toBeGreaterThan(20);
    expect(result.hasMetaDescription).toBe(true);
    expect(result.hasH1).toBe(true);
    expect(result.hasClickToCall).toBe(true);
    expect(result.hasWhatsAppLink).toBe(true);
    expect(result.hasLocalBusinessSchema).toBe(true);
    expect(result.hasOpenGraph).toBe(true);
    expect(result.detectedLocalityMentions).toContain("Hyderabad");
    expect(result.detectedLocalityMentions).toContain("Mehdipatnam");
    expect(result.detectedSocialLinks).toContain("Instagram");
    expect(result.detectedSocialLinks).toContain("LinkedIn");
  });
});

describe("inspectLiveWebsite", () => {
  it("returns reachable: false gracefully when fetch rejects or times out", async () => {
    const failingFetch: typeof fetch = async () => {
      throw new Error("network timeout");
    };

    const result = await inspectLiveWebsite("https://example.com", {
      fetchImpl: failingFetch,
      resolveHostIps: async () => ["93.184.216.34"],
    });

    expect(result.reachable).toBe(false);
    expect(result.errorReason).toBeTruthy();
  });

  it("blocks domains that resolve to private IP addresses via DNS rebinding", async () => {
    const result = await inspectLiveWebsite("https://rebind.example.com", {
      resolveHostIps: async () => ["127.0.0.1"],
    });

    expect(result.reachable).toBe(false);
    expect(result.errorReason).toMatch(/private|restricted/i);
  });
});
