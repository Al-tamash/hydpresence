import { NextResponse } from "next/server";
import { z } from "zod";
import { inspectLiveWebsite, validatePublicHttpUrl } from "@/lib/url-inspector";

const InspectRequestSchema = z.object({
  url: z.string().trim().min(3, "Please enter a website URL").max(300),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = InspectRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid website URL." },
        { status: 400 }
      );
    }

    const urlValidation = validatePublicHttpUrl(parsed.data.url);
    if (!urlValidation.ok) {
      return NextResponse.json({ error: urlValidation.error }, { status: 400 });
    }

    const inspection = await inspectLiveWebsite(urlValidation.url.href);
    return NextResponse.json({ inspection }, { status: 200 });
  } catch (error) {
    console.error("Failed to inspect website URL:", error);
    return NextResponse.json(
      { error: "Unable to process website inspection request." },
      { status: 400 }
    );
  }
}
