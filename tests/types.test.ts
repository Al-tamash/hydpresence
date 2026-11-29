import { describe, expect, it } from "vitest";
import {
  AuditInputSchema,
  BUSINESS_CATEGORIES,
  HYDERABAD_LOCALITIES,
} from "@/lib/types";

describe("AuditInputSchema", () => {
  const validInput = {
    businessName: "Deccan Bakehouse",
    category: "Restaurant / Bakery / Tiffin",
    locality: "Mehdipatnam",
    websiteUrl: "https://deccanbakehouse.in",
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
    averageRating: 4.5,
    reviewCount: 84,
    reviewsPerMonth: 6,
    respondsToReviews: true,
    activeSocialPlatforms: 2,
    postsRegularly: true,
    inquiryReplySpeed: "same_day" as const,
  };

  it("parses a complete valid Hyderabad business audit input", () => {
    const parsed = AuditInputSchema.safeParse(validInput);
    expect(parsed.success).toBe(true);
    expect(HYDERABAD_LOCALITIES).toContain("Mehdipatnam");
    expect(BUSINESS_CATEGORIES).toContain("Restaurant / Bakery / Tiffin");
  });

  it("treats empty websiteUrl string as undefined when business has no website", () => {
    const parsed = AuditInputSchema.safeParse({
      ...validInput,
      hasWebsite: false,
      websiteUrl: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.websiteUrl).toBeUndefined();
    }
  });

  it("rejects empty business name and out-of-range star ratings", () => {
    const emptyName = AuditInputSchema.safeParse({
      ...validInput,
      businessName: "   ",
    });
    expect(emptyName.success).toBe(false);

    const badRating = AuditInputSchema.safeParse({
      ...validInput,
      averageRating: 5.5,
    });
    expect(badRating.success).toBe(false);

    const negativeReviews = AuditInputSchema.safeParse({
      ...validInput,
      reviewCount: -3,
    });
    expect(negativeReviews.success).toBe(false);
  });
});
