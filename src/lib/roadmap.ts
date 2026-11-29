import type {
  AuditInput,
  RoadmapItem,
  ScoreBreakdown,
  WebsiteInspection,
} from "./types";

const PHASE_TITLES: Record<RoadmapItem["phase"], string> = {
  "Week 1–2": "Immediate Foundation (High Impact, Low Cost)",
  "Week 3–6": "Core Digital Assets & Local Search",
  "Week 7–12": "Consistent Engagement, Measurement & Governance",
};

export function generateActionRoadmap(
  input: AuditInput,
  breakdown: ScoreBreakdown,
  inspection?: WebsiteInspection
): RoadmapItem[] {
  const items: RoadmapItem[] = [];
  const added = new Set<string>();

  const push = (item: Omit<RoadmapItem, "phaseTitle">) => {
    if (added.has(item.id)) return;
    added.add(item.id);
    items.push({
      ...item,
      phaseTitle: PHASE_TITLES[item.phase],
    });
  };

  // --- Phase 1: Week 1–2 (GBP, Reviews, Response Speed) ---
  if (!input.gbpClaimed) {
    push({
      id: "claim-gbp",
      phase: "Week 1–2",
      pillar: "gbp",
      title: "Claim and verify your Google Business Profile",
      actionStep: `Register ${input.businessName} on Google Business Profile with exact ${input.locality}, Hyderabad map pin, primary category (${input.category}), working phone number, and business hours.`,
      impact: "High",
      effort: "Low",
      reportReference: "Chapter 6, Recommendation 1",
    });
  } else if (!input.gbpAccurateInfo || !input.gbpServicesListed || !input.gbpRecentPhotos) {
    const missingParts = [
      !input.gbpAccurateInfo ? "accurate hours, phone, and map pin" : null,
      !input.gbpServicesListed ? "clear service and price list" : null,
      !input.gbpRecentPhotos ? "8–10 real storefront and work photos" : null,
    ]
      .filter(Boolean)
      .join(", ");

    push({
      id: "complete-gbp-fields",
      phase: "Week 1–2",
      pillar: "gbp",
      title: "Complete missing Google Business Profile details",
      actionStep: `Update your ${input.locality} listing to add ${missingParts}. Complete profiles earn significantly more calls and direction taps in local search.`,
      impact: "High",
      effort: "Low",
      reportReference: "Chapter 6, Recommendation 1",
    });
  }

  if (input.reviewCount < 20 || input.reviewsPerMonth < 3) {
    push({
      id: "review-invitation-habit",
      phase: "Week 1–2",
      pillar: "reviews",
      title: "Start a steady customer review invitation process",
      actionStep: `Place a Google Review QR standee at your ${input.locality} counter and send a polite WhatsApp review link after completed orders. Aim for at least 3–5 genuine reviews every month.`,
      impact: "High",
      effort: "Low",
      reportReference: "Chapter 6, Recommendation 2",
    });
  }

  if (!input.respondsToReviews) {
    push({
      id: "reply-every-review",
      phase: "Week 1–2",
      pillar: "reviews",
      title: "Reply to every customer review within 48 hours",
      actionStep: `Assign one person to thank positive reviewers by name and respond calmly to negative reviews with an offline resolution contact.`,
      impact: "High",
      effort: "Low",
      reportReference: "Chapter 6, Recommendation 3",
    });
  }

  if (input.inquiryReplySpeed === "next_day" || input.inquiryReplySpeed === "slow_or_none") {
    push({
      id: "same-day-inquiry-sla",
      phase: "Week 1–2",
      pillar: "socialEngagement",
      title: "Set a same-day reply rule for calls and WhatsApp leads",
      actionStep: `Set up WhatsApp Business quick replies for timings, location in ${input.locality}, and core ${input.category} pricing so inquiries never wait overnight.`,
      impact: "High",
      effort: "Low",
      reportReference: "Chapter 6, Recommendation 8",
    });
  }

  // --- Phase 2: Week 3–6 (Website, Technical Signals, Local SEO) ---
  if (!input.hasWebsite) {
    push({
      id: "launch-mobile-website",
      phase: "Week 3–6",
      pillar: "website",
      title: "Launch a fast, mobile-first business website",
      actionStep: `Build a clean 3–5 page mobile-friendly HTTPS website for ${input.businessName} listing services, ${input.locality} address, hours, click-to-call button, and WhatsApp CTA.`,
      impact: "High",
      effort: "Medium",
      reportReference: "Chapter 6, Recommendation 4",
    });
  } else {
    const needsHttps = inspection?.reachable ? !inspection.httpsEnabled : !input.websiteHasHttps;
    const needsMobile = inspection?.reachable
      ? !inspection.hasMobileViewport
      : !input.websiteMobileFriendly;

    if (needsHttps || needsMobile) {
      push({
        id: "enable-https-mobile",
        phase: "Week 3–6",
        pillar: "website",
        title: "Fix HTTPS security and mobile viewport layout",
        actionStep: `Enable an SSL certificate (HTTPS) and add a responsive viewport meta tag so Hyderabad customers searching on smartphones see a fast, trustworthy page.`,
        impact: "High",
        effort: "Medium",
        reportReference: "Chapter 6, Recommendation 4",
      });
    }

    const needsContactCta = inspection?.reachable
      ? !inspection.hasClickToCall && !inspection.hasWhatsAppLink && !input.websiteHasContactCta
      : !input.websiteHasContactCta;

    if (needsContactCta) {
      push({
        id: "add-contact-cta",
        phase: "Week 3–6",
        pillar: "website",
        title: "Add direct Click-to-Call and WhatsApp buttons",
        actionStep: `Place a sticky mobile call (` + "`tel:`" + `) and WhatsApp link above the fold so visitors can inquire in one tap without copying phone numbers.`,
        impact: "High",
        effort: "Low",
        reportReference: "Chapter 6, Recommendation 4",
      });
    }

    if (
      inspection?.reachable &&
      (!inspection.hasMetaDescription || !inspection.hasH1 || !inspection.hasLocalBusinessSchema)
    ) {
      push({
        id: "add-local-seo-metadata",
        phase: "Week 3–6",
        pillar: "localSeo",
        title: "Add meta description, H1 heading, and LocalBusiness schema",
        actionStep: `Update your homepage with a clear H1 naming ${input.category} in ${input.locality}, Hyderabad, a 140-character meta description, and JSON-LD LocalBusiness structured data.`,
        impact: "Medium",
        effort: "Medium",
        reportReference: "Chapter 6, Recommendation 5",
      });
    }
  }

  if (!input.napConsistent || !input.localityKeywordsUsed || !input.websiteLinkedToGbp) {
    push({
      id: "standardize-nap-local-seo",
      phase: "Week 3–6",
      pillar: "localSeo",
      title: "Standardize Name, Address, Phone (NAP) and link GBP to website",
      actionStep: `Use the exact same business name, ${input.locality} address, and phone number across Google Business Profile, your website footer, Instagram, and Justdial/IndiaMART, and mention nearby Hyderabad landmarks naturally.`,
      impact: "Medium",
      effort: "Low",
      reportReference: "Chapter 6, Recommendation 5",
    });
  }

  // --- Phase 3: Week 7–12 (Social Cadence, Measurement & Governance) ---
  if (input.activeSocialPlatforms === 0 || !input.postsRegularly) {
    push({
      id: "focused-social-cadence",
      phase: "Week 7–12",
      pillar: "socialEngagement",
      title: "Commit to 1–2 social channels with weekly local updates",
      actionStep: `Focus on Instagram and WhatsApp Business instead of spreading thin across five apps. Share two short updates per week showing real work, offers, or customer results in ${input.locality}.`,
      impact: "Medium",
      effort: "Medium",
      reportReference: "Chapter 6, Recommendation 6",
    });
  }

  // Always include practical measurement & ownership governance (even for mature businesses)
  push({
    id: "monthly-kpi-tracking",
    phase: "Week 7–12",
    pillar: breakdown.totalScore >= 80 ? "reviews" : "localSeo",
    title: "Track monthly digital inquiries in a simple KPI log",
    actionStep: `Record monthly Google Business Profile views, calls, direction taps, website clicks, new reviews, and average rating on the 1st of every month to measure return on effort.`,
    impact: "Medium",
    effort: "Low",
    reportReference: "Chapter 6, Recommendation 10",
  });

  const ownerPossessive = /s$/i.test(input.businessName.trim())
    ? `${input.businessName.trim()}'`
    : `${input.businessName.trim()}'s`;

  push({
    id: "account-security-audit",
    phase: "Week 7–12",
    pillar: "gbp",
    title: "Keep domain, Google profile, and social ownership under owner control",
    actionStep: `Verify that your domain registrar, Google Business Profile primary owner email, and social accounts belong directly to ${ownerPossessive} owner with two-step verification enabled.`,
    impact: "Medium",
    effort: "Low",
    reportReference: "Chapter 6, Recommendation 12 & Appendix C",
  });

  const phaseOrder: Record<RoadmapItem["phase"], number> = {
    "Week 1–2": 1,
    "Week 3–6": 2,
    "Week 7–12": 3,
  };

  return items.sort((a, b) => phaseOrder[a.phase] - phaseOrder[b.phase]);
}
