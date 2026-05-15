import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db/client";
import { repo } from "@/lib/db/repositories";

export async function GET() {
  await ensureSchema();
  const submissions = await repo.listSubmissions();
  return NextResponse.json({ submissions });
}

export async function POST(request: Request) {
  await ensureSchema();
  const body = (await request.json()) as {
    intake: {
      businessName: string;
      entityType: string;
      states: string[];
      revenueBand: string;
      employeeCount: number | null;
      industryClass: string;
      requestedLines: string[];
      operationsSummary: string;
      priorCoverageStatus: string;
      lossHistorySummary: string;
    };
    documents: Array<{
      fileName: string;
      documentType: string;
      rawText: string;
    }>;
    transcript?: {
      fileName: string;
      rawText: string;
    } | null;
  };

  if (!body.intake.businessName || !body.intake.industryClass || body.intake.states.length === 0) {
    return NextResponse.json({ error: "Business name, industry class, and at least one state are required." }, { status: 400 });
  }

  const submissionId = await repo.createSubmission(body);
  return NextResponse.json({ submissionId });
}
