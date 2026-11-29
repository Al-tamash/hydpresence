import { describe, expect, it } from "vitest";
import {
  calculateAuditScore,
  calculateCustomerReadinessGap,
  calculateRelativeGrowth,
  classifyMaturityTier,
} from "@/lib/scoring";
import type { AuditInput } from "@/lib/types";

const offlineBusiness: AuditInput = {
  businessName: "Old City Tailors",
  category: "Retail Shop",
  locality: "Abids",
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

const matureBusiness: AuditInput = {
  businessName: "Banjara Dental Studio",
  category: "Clinic / Healthcare",
  locality: "Banjara Hills",
  websiteUrl: "https://banjaradental.in",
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
  averageRating: 4.8,
  reviewCount: 140,
  reviewsPerMonth: 10,
  respondsToReviews: true,
  activeSocialPlatforms: 2,
  postsRegularly: true,
  inquiryReplySpeed: "within_2h",
};

describe("calculateAuditScore", () => {
  it("scores a completely offline business at 0 with Offline / Nascent tier", () => {
    const result = calculateAuditScore(offlineBusiness);
    expect(result.totalScore).toBe(0);
    expect(result.maturityTier).toBe("Offline / Nascent");
    expect(result.pillars).toHaveLength(5);
    const totalMax = result.pillars.reduce((acc, p) => acc + p.maxScore, 0);
    expect(totalMax).toBe(100);
  });

  it("scores a fully optimized Hyderabad business at 100 with Digitally Mature tier", () => {
    const result = calculateAuditScore(matureBusiness);
    expect(result.totalScore).toBe(100);
    expect(result.maturityTier).toBe("Digitally Mature");
    expect(result.customerReadinessGapPoints).toBe(0);
  });

  it("guards against a misleading 5.0 rating backed by only 1 review", () => {
    const singleReview = calculateAuditScore({
      ...offlineBusiness,
      gbpClaimed: true,
      averageRating: 5.0,
      reviewCount: 1,
      reviewsPerMonth: 0,
      respondsToReviews: false,
    });
    const reviewsPillar = singleReview.pillars.find((p) => p.key === "reviews");
    expect(reviewsPillar).toBeDefined();
    expect(reviewsPillar!.score).toBeLessThan(10);
  });

  it("ignores website bonus checks when hasWebsite is false", () => {
    const result = calculateAuditScore({
      ...offlineBusiness,
      hasWebsite: false,
      websiteMobileFriendly: true,
      websiteHasHttps: true,
      websiteHasContactCta: true,
    });
    const websitePillar = result.pillars.find((p) => p.key === "website");
    expect(websitePillar!.score).toBe(0);
  });
});

describe("Appendix D formulas", () => {
  it("computes customer readiness gap matching Appendix D (86.3 - 39.4 = 46.9)", () => {
    expect(calculateCustomerReadinessGap(39.4, 86.3)).toBe(46.9);
  });

  it("computes relative growth matching Appendix D ((39.37 - 26.68) / 26.68 * 100 = 47.6)", () => {
    expect(calculateRelativeGrowth(26.68, 39.37)).toBe(47.6);
    expect(calculateRelativeGrowth(0, 25)).toBe(0);
  });

  it("classifies maturity tiers accurately at boundaries", () => {
    expect(classifyMaturityTier(34)).toBe("Offline / Nascent");
    expect(classifyMaturityTier(35)).toBe("Basic Listing");
    expect(classifyMaturityTier(59)).toBe("Basic Listing");
    expect(classifyMaturityTier(60)).toBe("Growing Presence");
    expect(classifyMaturityTier(79)).toBe("Growing Presence");
    expect(classifyMaturityTier(80)).toBe("Digitally Mature");
  });
});
