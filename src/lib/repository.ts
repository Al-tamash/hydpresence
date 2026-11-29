import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { desc, eq } from "drizzle-orm";
import { getNeonDb } from "@/db";
import { businessAudits } from "@/db/schema";
import { generateActionRoadmap } from "./roadmap";
import { calculateAuditScore } from "./scoring";
import { HYDERABAD_SEED_AUDITS } from "./seed-data";
import type { AuditInput, StoredAudit, WebsiteInspection } from "./types";

const LOCAL_STORE_PATH = path.join(process.cwd(), "data", "local-audits.json");

// In-memory mirror so serverless environments with read-only filesystems still retain session writes
let memoryAudits: StoredAudit[] = [];

async function readLocalStore(): Promise<StoredAudit[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StoredAudit[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // File does not exist yet — fall back to in-memory records
  }
  return memoryAudits;
}

async function writeLocalStore(audits: StoredAudit[]): Promise<void> {
  memoryAudits = audits;
  try {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(audits, null, 2), "utf-8");
  } catch {
    // Read-only filesystem (e.g. serverless without DATABASE_URL) — keep in memory
  }
}

function mergeWithSeeds(userAudits: StoredAudit[]): StoredAudit[] {
  const byId = new Map<string, StoredAudit>();
  for (const seed of HYDERABAD_SEED_AUDITS) {
    byId.set(seed.id, seed);
  }
  for (const audit of userAudits) {
    byId.set(audit.id, audit);
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export interface AuditFilter {
  locality?: string;
  category?: string;
}

export async function listAudits(filters: AuditFilter = {}): Promise<StoredAudit[]> {
  let records: StoredAudit[] = [];
  const db = getNeonDb();

  if (db) {
    try {
      const rows = await db
        .select()
        .from(businessAudits)
        .orderBy(desc(businessAudits.createdAt));

      records = rows.map((row) => ({
        id: row.id,
        createdAt: row.createdAt.toISOString(),
        isSeedSample: row.isSeedSample,
        input: row.inputJson,
        inspection: row.inspectionJson ?? undefined,
        breakdown: row.breakdownJson,
        roadmap: row.roadmapJson,
      }));
    } catch (error) {
      console.error("Neon DB read failed, falling back to local store:", error);
      records = await readLocalStore();
    }
  } else {
    records = await readLocalStore();
  }

  const combined = mergeWithSeeds(records);

  return combined.filter((audit) => {
    if (filters.locality && audit.input.locality !== filters.locality) {
      return false;
    }
    if (filters.category && audit.input.category !== filters.category) {
      return false;
    }
    return true;
  });
}

export async function getAuditById(id: string): Promise<StoredAudit | null> {
  const seedMatch = HYDERABAD_SEED_AUDITS.find((item) => item.id === id);
  const db = getNeonDb();

  if (db) {
    try {
      const rows = await db
        .select()
        .from(businessAudits)
        .where(eq(businessAudits.id, id))
        .limit(1);

      if (rows[0]) {
        const row = rows[0];
        return {
          id: row.id,
          createdAt: row.createdAt.toISOString(),
          isSeedSample: row.isSeedSample,
          input: row.inputJson,
          inspection: row.inspectionJson ?? undefined,
          breakdown: row.breakdownJson,
          roadmap: row.roadmapJson,
        };
      }
    } catch (error) {
      console.error("Neon DB lookup failed, falling back to local store:", error);
    }
  }

  const local = await readLocalStore();
  const localMatch = local.find((item) => item.id === id);
  return localMatch ?? seedMatch ?? null;
}

export async function createAudit(
  input: AuditInput,
  inspection?: WebsiteInspection
): Promise<StoredAudit> {
  const breakdown = calculateAuditScore(input, inspection);
  const roadmap = generateActionRoadmap(input, breakdown, inspection);

  const slugPrefix = input.businessName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
  const shortId = crypto.randomBytes(3).toString("hex");
  const id = `${slugPrefix || "audit"}-${shortId}`;

  const record: StoredAudit = {
    id,
    createdAt: new Date().toISOString(),
    isSeedSample: false,
    input,
    inspection,
    breakdown,
    roadmap,
  };

  const db = getNeonDb();
  if (db) {
    try {
      await db.insert(businessAudits).values({
        id: record.id,
        businessName: input.businessName,
        category: input.category,
        locality: input.locality,
        totalScore: breakdown.totalScore,
        maturityTier: breakdown.maturityTier,
        isSeedSample: false,
        inputJson: input,
        inspectionJson: inspection ?? null,
        breakdownJson: breakdown,
        roadmapJson: roadmap,
      });
      return record;
    } catch (error) {
      console.error("Neon DB insert failed, storing in local fallback:", error);
    }
  }

  const existing = await readLocalStore();
  await writeLocalStore([record, ...existing]);
  return record;
}
