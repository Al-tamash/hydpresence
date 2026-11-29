import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import type {
  AuditInput,
  RoadmapItem,
  ScoreBreakdown,
  WebsiteInspection,
} from "@/lib/types";

export const businessAudits = pgTable("business_audits", {
  id: text("id").primaryKey(),
  businessName: text("business_name").notNull(),
  category: text("category").notNull(),
  locality: text("locality").notNull(),
  totalScore: integer("total_score").notNull(),
  maturityTier: text("maturity_tier").notNull(),
  isSeedSample: boolean("is_seed_sample").notNull().default(false),
  inputJson: jsonb("input_json").$type<AuditInput>().notNull(),
  inspectionJson: jsonb("inspection_json").$type<WebsiteInspection | null>(),
  breakdownJson: jsonb("breakdown_json").$type<ScoreBreakdown>().notNull(),
  roadmapJson: jsonb("roadmap_json").$type<RoadmapItem[]>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
