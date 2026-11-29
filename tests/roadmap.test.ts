import { describe, expect, it } from "vitest";
import { calculateAuditScore } from "@/lib/scoring";
import { generateActionRoadmap } from "@/lib/roadmap";
import type { AuditInput, WebsiteInspection } from "@/lib/types";

const baseOffline: AuditInput = {
  businessName: "Tolichowki Tiffin House",
  category: "Restaurant / Bakery / Tiffin",
  locality: "Tolichowki",
  hasWebsite: false,
  websiteMobileFriendly: false,
  websiteHasHttps: false,
  websiteHasContactCta: false,
  gbpClaimed: false,
  gbpAccurateInfo: false,
  gbpRecentPhotos: false,
  gbpServicesListed: false,
  napConsistent: false,
  localityKeywordsUsed: false,
  websiteLinkedToGbp: false,
  averageRating: 0,
  reviewCount: 0,
  reviewsPerMonth: 0,
  respondsToReviews: false,
  activeSocialPlatforms: 0,
  postsRegularly: false,
  inquiryReplySpeed: "slow_or_none",
};

describe("generateActionRoadmap", () => {
  it("prioritizes claiming Google Business Profile first in Week 1-2 with High impact and Low effort", () => {
    const breakdown = calculateAuditScore(baseOffline);
    const roadmap = generateActionRoadmap(baseOffline, breakdown);

    expect(roadmap.length).toBeGreaterThanOrEqual(5);
    expect(roadmap[0].id).toBe("claim-gbp");
    expect(roadmap[0].phase).toBe("Week 1–2");
    expect(roadmap[0].impact).toBe("High");
    expect(roadmap[0].effort).toBe("Low");
    expect(roadmap[0].actionStep).toContain("Tolichowki");
  });

  it("adds HTTPS and mobile viewport remediation when live website inspection detects failures", () => {
    const input: AuditInput = {
      ...baseOffline,
      hasWebsite: true,
      websiteUrl: "http://example-hyderabad-shop.in",
      websiteHasHttps: false,
      websiteMobileFriendly: false,
      gbpClaimed: true,
      gbpAccurateInfo: true,
    };
    const inspection: WebsiteInspection = {
      requestedUrl: "http://example-hyderabad-shop.in",
      finalUrl: "http://example-hyderabad-shop.in/",
      reachable: true,
      statusCode: 200,
      responseTimeMs: 420,
      httpsEnabled: false,
      hasMobileViewport: false,
      title: "Shop",
      titleLength: 4,
      hasMetaDescription: false,
      metaDescriptionLength: 0,
      hasH1: false,
      hasClickToCall: false,
      hasWhatsAppLink: false,
      hasLocalBusinessSchema: false,
      hasOpenGraph: false,
      detectedLocalityMentions: [],
      detectedSocialLinks: [],
    };
    const breakdown = calculateAuditScore(input, inspection);
    const roadmap = generateActionRoadmap(input, breakdown, inspection);
    const ids = roadmap.map((item) => item.id);

    expect(ids).toContain("enable-https-mobile");
    expect(ids).toContain("add-local-seo-metadata");
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("returns ongoing measurement and governance tasks for an already mature business", () => {
    const mature: AuditInput = {
      businessName: "Madhapur Precision Clinic",
      category: "Clinic / Healthcare",
      locality: "Madhapur",
      websiteUrl: "https://madhapurclinic.in",
      hasWebsite: true,
      websiteMobileFriendly: true,
      websiteHasHttps: true,
      websiteHasContactCta: true,
      gbpClaimed: true,
      gbpAccurateInfo: true,
      gbpRecentPhotos: true,
      gbpServicesListed: true,
      napConsistent: true,
      localityKeywordsUsed: true,
      websiteLinkedToGbp: true,
      averageRating: 4.9,
      reviewCount: 180,
      reviewsPerMonth: 12,
      respondsToReviews: true,
      activeSocialPlatforms: 2,
      postsRegularly: true,
      inquiryReplySpeed: "within_2h",
    };
    const breakdown = calculateAuditScore(mature);
    const roadmap = generateActionRoadmap(mature, breakdown);

    expect(roadmap.length).toBeGreaterThanOrEqual(2);
    expect(roadmap.some((item) => item.id === "monthly-kpi-tracking")).toBe(true);
    expect(roadmap.some((item) => item.id === "account-security-audit")).toBe(true);
  });

  it("formats possessive grammar cleanly for business names ending in s", () => {
    const input = { ...baseOffline, businessName: "Edone Solutions" };
    const breakdown = calculateAuditScore(input);
    const roadmap = generateActionRoadmap(input, breakdown);
    const securityTask = roadmap.find((item) => item.id === "account-security-audit");
    expect(securityTask?.actionStep).toContain("Edone Solutions' owner");
    expect(securityTask?.actionStep).not.toContain("Edone Solutions's");
  });
});
