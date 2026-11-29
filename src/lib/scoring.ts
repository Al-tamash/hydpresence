import type {
  AuditInput,
  MaturityTier,
  PillarScore,
  ScoreBreakdown,
  WebsiteInspection,
} from "./types";

/**
 * Household internet access benchmark in India (86.3%) from MoSPI CMS: Telecom, 2025,
 * used in Chapter 4 and Appendix D of the research report.
 */
export const DEFAULT_CUSTOMER_READINESS_PCT = 86.3;

const HYDERABAD_PILLAR_BENCHMARKS: Record<PillarScore["key"], number> = {
  website: 58,
  gbp: 72,
  localSeo: 54,
  reviews: 64,
  socialEngagement: 61,
};

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Appendix D formula: Gap (points) = customer-side percentage - enterprise-side percentage.
 * Clamped at 0 when the business exceeds the customer-readiness benchmark.
 */
export function calculateCustomerReadinessGap(
  enterpriseScorePct: number,
  customerReadinessPct: number = DEFAULT_CUSTOMER_READINESS_PCT
): number {
  const rawGap = customerReadinessPct - enterpriseScorePct;
  return roundOneDecimal(Math.max(0, rawGap));
}

/**
 * Appendix D formula: Relative growth (%) = (later - earlier) / earlier * 100.
 */
export function calculateRelativeGrowth(earlier: number, later: number): number {
  if (earlier <= 0) return 0;
  return roundOneDecimal(((later - earlier) / earlier) * 100);
}

export function classifyMaturityTier(totalScore: number): MaturityTier {
  if (totalScore >= 80) return "Digitally Mature";
  if (totalScore >= 60) return "Growing Presence";
  if (totalScore >= 35) return "Basic Listing";
  return "Offline / Nascent";
}

function scoreWebsitePillar(
  input: AuditInput,
  inspection?: WebsiteInspection
): number {
  if (!input.hasWebsite) return 0;

  let points = 7; // Base owned website presence

  const hasHttps =
    inspection && inspection.reachable
      ? inspection.httpsEnabled
      : input.websiteHasHttps;
  const mobileFriendly =
    inspection && inspection.reachable
      ? inspection.hasMobileViewport
      : input.websiteMobileFriendly;
  const hasContactCta =
    inspection && inspection.reachable
      ? inspection.hasClickToCall || inspection.hasWhatsAppLink || input.websiteHasContactCta
      : input.websiteHasContactCta;

  if (mobileFriendly) points += 7;
  if (hasHttps) points += 5;
  if (hasContactCta) points += 6;

  return clamp(points, 0, 25);
}

function scoreGbpPillar(input: AuditInput): number {
  if (!input.gbpClaimed) return 0;
  let points = 9;
  if (input.gbpAccurateInfo) points += 6;
  if (input.gbpRecentPhotos) points += 5;
  if (input.gbpServicesListed) points += 5;
  return clamp(points, 0, 25);
}

function scoreLocalSeoPillar(
  input: AuditInput,
  inspection?: WebsiteInspection
): number {
  let points = 0;
  if (input.napConsistent) points += 6;

  const hasLocalitySignals =
    input.localityKeywordsUsed ||
    Boolean(inspection?.reachable && inspection.detectedLocalityMentions.length > 0);
  if (hasLocalitySignals) points += 5;

  if (input.websiteLinkedToGbp && input.hasWebsite && input.gbpClaimed) {
    points += 4;
  }

  return clamp(points, 0, 15);
}

function scoreReviewsPillar(input: AuditInput): number {
  if (input.reviewCount <= 0) return 0;

  // Guard against misleading high rating backed by very few reviews
  const volumeConfidence =
    input.reviewCount >= 50
      ? 1
      : input.reviewCount >= 20
        ? 0.85
        : input.reviewCount >= 10
          ? 0.65
          : input.reviewCount >= 5
            ? 0.45
            : 0.25;

  const ratingPoints =
    input.averageRating >= 4.5
      ? 8
      : input.averageRating >= 4.0
        ? 6
        : input.averageRating >= 3.5
          ? 4
          : 2;

  const adjustedRatingPoints = Math.round(ratingPoints * volumeConfidence);

  const volumePoints =
    input.reviewCount >= 50
      ? 4
      : input.reviewCount >= 15
        ? 3
        : input.reviewCount >= 5
          ? 2
          : 1;

  const cadencePoints =
    input.reviewsPerMonth >= 5 ? 4 : input.reviewsPerMonth >= 2 ? 3 : input.reviewsPerMonth >= 1 ? 2 : 0;

  const responsePoints = input.respondsToReviews ? 4 : 0;

  return clamp(
    adjustedRatingPoints + volumePoints + cadencePoints + responsePoints,
    0,
    20
  );
}

function scoreSocialEngagementPillar(input: AuditInput): number {
  let points = 0;

  if (input.activeSocialPlatforms >= 2) {
    points += 5;
  } else if (input.activeSocialPlatforms === 1) {
    points += 3;
  }

  if (input.postsRegularly && input.activeSocialPlatforms > 0) {
    points += 4;
  }

  if (input.inquiryReplySpeed === "within_2h") {
    points += 6;
  } else if (input.inquiryReplySpeed === "same_day") {
    points += 5;
  } else if (input.inquiryReplySpeed === "next_day") {
    points += 2;
  }

  return clamp(points, 0, 15);
}

function summarizePillar(key: PillarScore["key"], pct: number): string {
  if (pct >= 80) {
    return "Strong foundation aligned with urban Hyderabad customer expectations.";
  }
  if (pct >= 55) {
    return "Functional baseline in place, with clear room for conversion gains.";
  }
  if (pct > 0) {
    return "Partial visibility; missing signals are likely costing local inquiries.";
  }
  if (key === "website") {
    return "No owned website yet; relying purely on third-party listings.";
  }
  if (key === "gbp") {
    return "Not claimed on Google Business Profile; invisible in local map searches.";
  }
  return "Currently inactive; high-leverage starting point for local discovery.";
}

export function calculateAuditScore(
  input: AuditInput,
  inspection?: WebsiteInspection
): ScoreBreakdown {
  const website = scoreWebsitePillar(input, inspection);
  const gbp = scoreGbpPillar(input);
  const localSeo = scoreLocalSeoPillar(input, inspection);
  const reviews = scoreReviewsPillar(input);
  const socialEngagement = scoreSocialEngagementPillar(input);

  const pillars: PillarScore[] = [
    {
      key: "website",
      label: "Website & Mobile Readiness",
      score: website,
      maxScore: 25,
      percentage: Math.round((website / 25) * 100),
      hyderabadBenchmarkPct: HYDERABAD_PILLAR_BENCHMARKS.website,
      summary: summarizePillar("website", Math.round((website / 25) * 100)),
    },
    {
      key: "gbp",
      label: "Google Business Profile",
      score: gbp,
      maxScore: 25,
      percentage: Math.round((gbp / 25) * 100),
      hyderabadBenchmarkPct: HYDERABAD_PILLAR_BENCHMARKS.gbp,
      summary: summarizePillar("gbp", Math.round((gbp / 25) * 100)),
    },
    {
      key: "localSeo",
      label: "Local Search & NAP Consistency",
      score: localSeo,
      maxScore: 15,
      percentage: Math.round((localSeo / 15) * 100),
      hyderabadBenchmarkPct: HYDERABAD_PILLAR_BENCHMARKS.localSeo,
      summary: summarizePillar("localSeo", Math.round((localSeo / 15) * 100)),
    },
    {
      key: "reviews",
      label: "Online Reviews & Reputation",
      score: reviews,
      maxScore: 20,
      percentage: Math.round((reviews / 20) * 100),
      hyderabadBenchmarkPct: HYDERABAD_PILLAR_BENCHMARKS.reviews,
      summary: summarizePillar("reviews", Math.round((reviews / 20) * 100)),
    },
    {
      key: "socialEngagement",
      label: "Social Presence & Response Speed",
      score: socialEngagement,
      maxScore: 15,
      percentage: Math.round((socialEngagement / 15) * 100),
      hyderabadBenchmarkPct: HYDERABAD_PILLAR_BENCHMARKS.socialEngagement,
      summary: summarizePillar(
        "socialEngagement",
        Math.round((socialEngagement / 15) * 100)
      ),
    },
  ];

  const totalScore = clamp(
    website + gbp + localSeo + reviews + socialEngagement,
    0,
    100
  );

  return {
    totalScore,
    maxScore: 100,
    maturityTier: classifyMaturityTier(totalScore),
    customerReadinessBenchmarkPct: DEFAULT_CUSTOMER_READINESS_PCT,
    customerReadinessGapPoints: calculateCustomerReadinessGap(
      totalScore,
      DEFAULT_CUSTOMER_READINESS_PCT
    ),
    pillars,
  };
}
