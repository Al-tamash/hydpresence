import { NextResponse } from "next/server";
import { z } from "zod";
import { createAudit, listAudits } from "@/lib/repository";
import { AuditInputSchema, WebsiteInspectionSchema } from "@/lib/types";

const CreateAuditPayloadSchema = z.object({
  input: AuditInputSchema,
  inspection: WebsiteInspectionSchema.optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locality = searchParams.get("locality") || undefined;
  const category = searchParams.get("category") || undefined;

  const audits = await listAudits({ locality, category });
  return NextResponse.json({ audits }, { status: 200 });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = CreateAuditPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid audit submission.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const audit = await createAudit(parsed.data.input, parsed.data.inspection);
    return NextResponse.json({ audit }, { status: 201 });
  } catch (error) {
    console.error("Failed to create business audit:", error);
    return NextResponse.json(
      { error: "Could not save business audit. Please try again." },
      { status: 400 }
    );
  }
}
