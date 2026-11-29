import { z } from "zod";

export const HYDERABAD_LOCALITIES = [
  "Mehdipatnam",
  "Banjara Hills",
  "Jubilee Hills",
  "Madhapur",
  "Gachibowli",
  "Kukatpally",
  "Ameerpet",
  "Secunderabad",
  "Begumpet",
  "Tolichowki",
  "Himayatnagar",
  "Dilsukhnagar",
  "Miyapur",
  "Kondapur",
  "Abids",
] as const;

export const BUSINESS_CATEGORIES = [
  "Clinic / Healthcare",
  "Restaurant / Bakery / Tiffin",
  "Coaching / Tuition Center",
  "Retail Shop",
  "Salon / Wellness",
  "Electronics / Mobile Repair",
  "Home Services",
  "Professional Services",
] as const;

export const INQUIRY_REPLY_SPEEDS = [
  "within_2h",
  "same_day",
  "next_day",
  "slow_or_none",
] as const;

export type InquiryReplySpeed = (typeof INQUIRY_REPLY_SPEEDS)[number];

export const WebsiteInspectionSchema = z.object({
  requestedUrl: z.string(),
  finalUrl: z.string().optional(),
  reachable: z.boolean(),
  statusCode: z.number().int().optional(),
  responseTimeMs: z.number().nonnegative().optional(),
  httpsEnabled: z.boolean(),
  hasMobileViewport: z.boolean(),
  title: z.string().optional(),
  titleLength: z.number().int().nonnegative(),
  hasMetaDescription: z.boolean(),
  metaDescriptionLength: z.number().int().nonnegative(),
  hasH1: z.boolean(),
  hasClickToCall: z.boolean(),
  hasWhatsAppLink: z.boolean(),
  hasLocalBusinessSchema: z.boolean(),
  hasOpenGraph: z.boolean(),
  detectedLocalityMentions: z.array(z.string()),
  detectedSocialLinks: z.array(z.string()),
  errorReason: z.string().optional(),
});

export type WebsiteInspection = z.infer<typeof WebsiteInspectionSchema>;

export const AuditInputSchema = z.object({
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(120),
  category: z.enum(BUSINESS_CATEGORIES),
  locality: z.enum(HYDERABAD_LOCALITIES),
  websiteUrl: z
    .string()
    .trim()
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
  hasWebsite: z.boolean(),
  websiteMobileFriendly: z.boolean(),
  websiteHasHttps: z.boolean(),
  websiteHasContactCta: z.boolean(),
  gbpClaimed: z.boolean(),
  gbpAccurateInfo: z.boolean(),
  gbpRecentPhotos: z.boolean(),
  gbpServicesListed: z.boolean(),
  napConsistent: z.boolean(),
  localityKeywordsUsed: z.boolean(),
  websiteLinkedToGbp: z.boolean(),
  averageRating: z.number().min(0).max(5),
  reviewCount: z.number().int().min(0).max(50000),
  reviewsPerMonth: z.number().int().min(0).max(1000),
  respondsToReviews: z.boolean(),
  activeSocialPlatforms: z.number().int().min(0).max(5),
  postsRegularly: z.boolean(),
  inquiryReplySpeed: z.enum(INQUIRY_REPLY_SPEEDS),
});

export type AuditInput = z.infer<typeof AuditInputSchema>;

export type MaturityTier =
  | "Offline / Nascent"
  | "Basic Listing"
  | "Growing Presence"
  | "Digitally Mature";

export interface PillarScore {
  key: "website" | "gbp" | "localSeo" | "reviews" | "socialEngagement";
  label: string;
  score: number;
  maxScore: number;
  percentage: number;
  hyderabadBenchmarkPct: number;
  summary: string;
}

export interface ScoreBreakdown {
  totalScore: number;
  maxScore: 100;
  maturityTier: MaturityTier;
  customerReadinessBenchmarkPct: number;
  customerReadinessGapPoints: number;
  pillars: PillarScore[];
}

export interface RoadmapItem {
  id: string;
  phase: "Week 1–2" | "Week 3–6" | "Week 7–12";
  phaseTitle: string;
  pillar: PillarScore["key"];
  title: string;
  actionStep: string;
  impact: "High" | "Medium";
  effort: "Low" | "Medium" | "High";
  reportReference: string;
}

export interface StoredAudit {
  id: string;
  createdAt: string;
  isSeedSample: boolean;
  input: AuditInput;
  inspection?: WebsiteInspection;
  breakdown: ScoreBreakdown;
  roadmap: RoadmapItem[];
}
