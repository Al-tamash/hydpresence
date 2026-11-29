import { describe, expect, it } from "vitest";
import { createAudit, getAuditById, listAudits } from "@/lib/repository";
import { HYDERABAD_SEED_AUDITS, NATIONAL_BENCHMARKS } from "@/lib/seed-data";
import type { AuditInput } from "@/lib/types";

describe("Hyderabad seed data and benchmarks", () => {
  it("provides 12 diverse Hyderabad small business seed audits and MoSPI benchmarks", () => {
    expect(HYDERABAD_SEED_AUDITS).toHaveLength(12);
    expect(NATIONAL_BENCHMARKS.asuseInternetAdoption).toHaveLength(3);
    expect(NATIONAL_BENCHMARKS.customerInternetAccessPct).toBe(86.3);
  });
});

describe("audit repository (zero-config fallback when DATABASE_URL is unset)", () => {
  it("returns seeded audits and filters by locality and category", async () => {
    const all = await listAudits();
    expect(all.length).toBeGreaterThanOrEqual(12);

    const mehdipatnam = await listAudits({ locality: "Mehdipatnam" });
    expect(mehdipatnam.length).toBeGreaterThanOrEqual(1);
    expect(mehdipatnam.every((a) => a.input.locality === "Mehdipatnam")).toBe(true);

    const clinics = await listAudits({ category: "Clinic / Healthcare" });
    expect(clinics.length).toBeGreaterThanOrEqual(1);
    expect(clinics.every((a) => a.input.category === "Clinic / Healthcare")).toBe(true);
  });

  it("creates, scores, persists, and retrieves a new Hyderabad business audit", async () => {
    const input: AuditInput = {
      businessName: "Begumpet Optical Care",
      category: "Retail Shop",
      locality: "Begumpet",
      websiteUrl: "https://begumpetoptical.in",
      hasWebsite: true,
      websiteMobileFriendly: true,
      websiteHasHttps: true,
      websiteHasContactCta: false,
      gbpClaimed: true,
      gbpAccurateInfo: true,
      gbpRecentPhotos: false,
      gbpServicesListed: true,
      napConsistent: true,
      localityKeywordsUsed: false,
      websiteLinkedToGbp: true,
      averageRating: 4.3,
      reviewCount: 38,
      reviewsPerMonth: 3,
      respondsToReviews: false,
      activeSocialPlatforms: 1,
      postsRegularly: false,
      inquiryReplySpeed: "same_day",
    };

    const created = await createAudit(input);
    expect(created.id).toBeTruthy();
    expect(created.breakdown.totalScore).toBeGreaterThan(0);
    expect(created.roadmap.length).toBeGreaterThan(0);

    const fetched = await getAuditById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched!.input.businessName).toBe("Begumpet Optical Care");
  });
});
