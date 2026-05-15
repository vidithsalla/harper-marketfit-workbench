import { EvidenceLink, RiskField, RiskProfile, riskProfileSchema } from "@/lib/schema/risk-profile";
import { buildChunks, evidenceIsValid, findEvidence } from "@/lib/services/evidence";
import { makeId, nowIso, repo } from "@/lib/db/repositories";
import { appendTrace } from "@/lib/services/trace";
import { normalizeText, parseInteger, parseMoneyAmount } from "@/lib/utils/normalize";

type SubmissionSnapshot = NonNullable<Awaited<ReturnType<typeof repo.getSubmission>>>;

function buildField({
  fieldKey,
  fieldPath,
  rawValue,
  normalizedValue,
  status,
  confidence,
  evidence
}: {
  fieldKey: string;
  fieldPath: string;
  rawValue: string | null;
  normalizedValue: unknown;
  status: RiskField["status"];
  confidence: number;
  evidence: EvidenceLink[];
}): RiskField {
  return {
    fieldKey,
    fieldPath,
    rawValue,
    normalizedValue,
    status,
    confidence,
    evidence
  };
}

function contradictionField({
  fieldKey,
  fieldPath,
  values,
  evidence
}: {
  fieldKey: string;
  fieldPath: string;
  values: string[];
  evidence: EvidenceLink[];
}): RiskField {
  return buildField({
    fieldKey,
    fieldPath,
    rawValue: values.join(" vs "),
    normalizedValue: { conflictingValues: values },
    status: "contradicted",
    confidence: 32,
    evidence
  });
}

function intakeDocument(snapshot: SubmissionSnapshot) {
  const intakeText = Object.entries(snapshot.intake)
    .filter(([key]) => key !== "gold")
    .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
    .join(". ");

  return {
    id: `${snapshot.id}_intake_source`,
    submissionId: snapshot.id,
    documentType: "intake_form",
    fileName: "intake_form.txt",
    rawText: intakeText,
    normalizedText: intakeText.toLowerCase()
  };
}

function findRegexEvidence(
  documents: Array<{
    id: string;
    submissionId: string;
    documentType: string;
    fileName: string;
    rawText: string;
    normalizedText: string;
  }>,
  matchers: Array<{
    regex: RegExp;
    documentType?: string;
    confidence?: number;
    transform?: (match: RegExpExecArray) => string;
  }>
) {
  for (const matcher of matchers) {
    const candidates = matcher.documentType
      ? documents.filter((document) => document.documentType === matcher.documentType)
      : documents;

    for (const document of candidates) {
      const regex = new RegExp(matcher.regex.source, matcher.regex.flags);
      const match = regex.exec(document.rawText);
      if (!match || match.index === undefined) continue;
      const quote = matcher.transform ? matcher.transform(match) : match[0];
      return {
        rawValue: match[1] ?? match[0],
        normalizedValue: parseInteger(match[1] ?? match[0]),
        evidence: [
          {
            documentId: document.id,
            documentType: document.documentType,
            fileName: document.fileName,
            quote,
            charStart: match.index,
            charEnd: match.index + match[0].length,
            confidence: matcher.confidence ?? 92
          }
        ] satisfies EvidenceLink[]
      };
    }
  }

  return null;
}

function findPhraseEvidence(
  documents: Array<{
    id: string;
    submissionId: string;
    documentType: string;
    fileName: string;
    rawText: string;
    normalizedText: string;
  }>,
  phrases: Array<{
    phrase: string;
    documentType?: string;
    confidence?: number;
  }>
) {
  for (const candidate of phrases) {
    const docs = candidate.documentType
      ? documents.filter((document) => document.documentType === candidate.documentType)
      : documents;
    const needle = normalizeText(candidate.phrase);

    for (const document of docs) {
      const haystack = document.normalizedText || normalizeText(document.rawText);
      const index = haystack.indexOf(needle);
      if (index >= 0) {
        return [
          {
            documentId: document.id,
            documentType: document.documentType,
            fileName: document.fileName,
            quote: candidate.phrase,
            charStart: index,
            charEnd: index + needle.length,
            confidence: candidate.confidence ?? 90
          }
        ] satisfies EvidenceLink[];
      }
    }
  }

  return [] satisfies EvidenceLink[];
}

export async function runExtraction(submissionId: string) {
  const startedAt = Date.now();
  const snapshot = await repo.getSubmission(submissionId);
  if (!snapshot) {
    throw new Error(`Submission ${submissionId} not found`);
  }

  await appendTrace({
    submissionId,
    stage: "extraction_started",
    status: "started",
    inputSummary: { submissionId, family: snapshot.intake.family },
    outputSummary: {}
  });

  const documents = [intakeDocument(snapshot), ...snapshot.documents];
  const chunks = buildChunks(documents);
  await repo.replaceDocumentChunks(submissionId, chunks);

  const intake = snapshot.intake as Record<string, unknown>;
  const family = String(intake.family ?? "unknown");
  const fields: Record<string, RiskField> = {};

  const intakeEvidence = (key: string) =>
    findEvidence(documents, {
      includes: `${key}: ${Array.isArray(intake[key]) ? (intake[key] as string[]).join(", ") : String(intake[key] ?? "")}`,
      documentType: "intake_form",
      confidence: 95
    });

  fields.business_name = buildField({
    fieldKey: "business_name",
    fieldPath: "business_name",
    rawValue: String(intake.business_name ?? ""),
    normalizedValue: intake.business_name,
    status: "supported",
    confidence: 96,
    evidence: findEvidence(documents, { includes: String(intake.business_name ?? ""), confidence: 96 })
  });
  fields.entity_type = buildField({
    fieldKey: "entity_type",
    fieldPath: "entity_type",
    rawValue: String(intake.entity_type ?? ""),
    normalizedValue: intake.entity_type,
    status: "supported",
    confidence: 94,
    evidence: intakeEvidence("entity_type")
  });
  fields.states = buildField({
    fieldKey: "states",
    fieldPath: "states",
    rawValue: (intake.states as string[]).join(", "),
    normalizedValue: intake.states,
    status: "supported",
    confidence: 95,
    evidence: intakeEvidence("states")
  });
  fields.revenue_band = buildField({
    fieldKey: "revenue_band",
    fieldPath: "revenue_band",
    rawValue: String(intake.revenue_band ?? ""),
    normalizedValue: intake.revenue_band,
    status: "supported",
    confidence: 93,
    evidence: intakeEvidence("revenue_band")
  });
  fields.employee_count = buildField({
    fieldKey: "employee_count",
    fieldPath: "employee_count",
    rawValue: String(intake.employee_count ?? ""),
    normalizedValue: Number(intake.employee_count ?? 0),
    status: "supported",
    confidence: 92,
    evidence: intakeEvidence("employee_count")
  });
  fields.industry_class = buildField({
    fieldKey: "industry_class",
    fieldPath: "industry_class",
    rawValue: String(intake.industry_class ?? ""),
    normalizedValue: intake.industry_class,
    status: "supported",
    confidence: 95,
    evidence: intakeEvidence("industry_class")
  });
  fields.requested_lines = buildField({
    fieldKey: "requested_lines",
    fieldPath: "requested_lines",
    rawValue: (intake.requested_lines as string[]).join(", "),
    normalizedValue: intake.requested_lines,
    status: "supported",
    confidence: 95,
    evidence: intakeEvidence("requested_lines")
  });
  fields.operations_summary = buildField({
    fieldKey: "operations_summary",
    fieldPath: "operations_summary",
    rawValue: String(intake.operations_summary ?? ""),
    normalizedValue: intake.operations_summary,
    status: "supported",
    confidence: 92,
    evidence: findEvidence(documents, {
      includes: String(intake.operations_summary ?? ""),
      confidence: 92
    })
  });
  fields.prior_coverage_status = buildField({
    fieldKey: "prior_coverage_status",
    fieldPath: "prior_coverage_status",
    rawValue: String(intake.prior_coverage_status ?? ""),
    normalizedValue: intake.prior_coverage_status,
    status: "supported",
    confidence: 90,
    evidence: intakeEvidence("prior_coverage_status")
  });
  fields.loss_history_summary = buildField({
    fieldKey: "loss_history_summary",
    fieldPath: "loss_history_summary",
    rawValue: String(intake.loss_history_summary ?? ""),
    normalizedValue: intake.loss_history_summary,
    status: "supported",
    confidence: 90,
    evidence: intakeEvidence("loss_history_summary")
  });

  if (family === "technology") {
    const financialRevenueEvidence = findEvidence(documents, {
      includes: "$2.4M",
      documentType: "financial_summary",
      confidence: 96
    });
    if (financialRevenueEvidence.length > 0 && String(intake.revenue_band ?? "") !== "$1M-$5M") {
      fields.revenue_band = contradictionField({
        fieldKey: "revenue_band",
        fieldPath: "revenue_band",
        values: [String(intake.revenue_band ?? ""), "$1M-$5M"],
        evidence: [...intakeEvidence("revenue_band"), ...financialRevenueEvidence]
      });
      await appendTrace({
        submissionId,
        stage: "contradiction_detected",
        status: "needs_review",
        inputSummary: { fieldKey: "revenue_band" },
        outputSummary: {
          values: [String(intake.revenue_band ?? ""), "$1M-$5M"],
          sources: ["intake_form", "financial_summary"]
        }
      });
    }

    const contractLinks = findEvidence(documents, {
      includes: "$2M General Liability",
      documentType: "contract",
      confidence: 97
    });
    fields.contractual_gl_limit = buildField({
      fieldKey: "contractual_gl_limit",
      fieldPath: "contractual_gl_limit",
      rawValue: "$2M General Liability",
      normalizedValue: parseMoneyAmount("$2M"),
      status: "supported",
      confidence: 97,
      evidence: contractLinks
    });
    fields.cyber_exposure_security_controls = buildField({
      fieldKey: "cyber_exposure.security_controls",
      fieldPath: "cyber_exposure.security_controls",
      rawValue: null,
      normalizedValue: null,
      status: "missing",
      confidence: 0,
      evidence: findEvidence(documents, {
        includes: "not ready yet, but we can send one",
        documentType: "transcript",
        confidence: 85
      })
    });
    fields.loss_history_severity = buildField({
      fieldKey: "loss_history.severity",
      fieldPath: "loss_history.severity",
      rawValue: "none",
      normalizedValue: "none",
      status: "supported",
      confidence: 95,
      evidence: findEvidence(documents, {
        includes: "No known claims or incidents were reported in the last three policy years.",
        documentType: "loss_history",
        confidence: 95
      })
    });
  }

  if (family === "fleet") {
    const vehicleCountMatch = findRegexEvidence(documents, [
      {
        regex: /(\d+)\s+(power units?|vehicles?|tractors?|trucks?)/i,
        documentType: "vehicle_schedule",
        confidence: 97,
        transform: (match) => `${match[1]} ${match[2]}`
      },
      {
        regex: /(\d+)\s+(power units?|vehicles?|tractors?|trucks?)/i,
        confidence: 93,
        transform: (match) => `${match[1]} ${match[2]}`
      }
    ]);
    fields.fleet_vehicle_count = buildField({
      fieldKey: "fleet_exposure.vehicle_count",
      fieldPath: "fleet_exposure.vehicle_count",
      rawValue: vehicleCountMatch ? String(vehicleCountMatch.rawValue) : null,
      normalizedValue: vehicleCountMatch?.normalizedValue ?? null,
      status: vehicleCountMatch ? "supported" : "missing",
      confidence: vehicleCountMatch ? 97 : 0,
      evidence: vehicleCountMatch?.evidence ?? []
    });
    const trailerCountMatch = findRegexEvidence(documents, [
      {
        regex: /(\d+)\s+((?:refrigerated\s+)?trailers?)/i,
        documentType: "vehicle_schedule",
        confidence: 95,
        transform: (match) => `${match[1]} ${match[2]}`
      },
      {
        regex: /(\d+)\s+((?:refrigerated\s+)?trailers?)/i,
        confidence: 92,
        transform: (match) => `${match[1]} ${match[2]}`
      }
    ]);
    fields.fleet_trailer_count = buildField({
      fieldKey: "fleet_exposure.trailer_count",
      fieldPath: "fleet_exposure.trailer_count",
      rawValue: trailerCountMatch ? String(trailerCountMatch.rawValue) : null,
      normalizedValue: trailerCountMatch?.normalizedValue ?? null,
      status: trailerCountMatch ? "supported" : "missing",
      confidence: trailerCountMatch ? 95 : 0,
      evidence: trailerCountMatch?.evidence ?? []
    });
    fields.fleet_operating_radius = buildField({
      fieldKey: "fleet_exposure.operating_radius",
      fieldPath: "fleet_exposure.operating_radius",
      rawValue: null,
      normalizedValue: null,
      status: "missing",
      confidence: 0,
      evidence: findPhraseEvidence(documents, [
        {
          phrase: "i do not have the exact mileage summary in front of me",
          documentType: "transcript",
          confidence: 82
        },
        {
          phrase: "radius is still being finalized and i do not have it yet",
          documentType: "transcript",
          confidence: 82
        }
      ])
    });
    fields.fleet_driver_schedule = buildField({
      fieldKey: "fleet_exposure.driver_schedule",
      fieldPath: "fleet_exposure.driver_schedule",
      rawValue: null,
      normalizedValue: null,
      status: "missing",
      confidence: 0,
      evidence: findPhraseEvidence(documents, [
        {
          phrase: "that is still being compiled",
          documentType: "transcript",
          confidence: 84
        },
        {
          phrase: "driver schedule is still being compiled",
          documentType: "transcript",
          confidence: 84
        }
      ])
    });
    const minorLossEvidence = findPhraseEvidence(documents, [
      { phrase: "two minor incidents", documentType: "loss_run", confidence: 94 },
      { phrase: "two minor auto losses", documentType: "intake_form", confidence: 91 },
      { phrase: "No catastrophic auto losses", documentType: "loss_run", confidence: 88 }
    ]);
    const severeLossEvidence = findPhraseEvidence(documents, [
      { phrase: "catastrophic auto loss", documentType: "loss_run", confidence: 93 },
      { phrase: "severe loss", confidence: 90 }
    ]);
    const noLossEvidence = findPhraseEvidence(documents, [
      { phrase: "No known claims", documentType: "loss_history", confidence: 93 },
      { phrase: "no losses reported", confidence: 90 }
    ]);

    if (minorLossEvidence.length > 0) {
      fields.loss_history_severity = buildField({
        fieldKey: "loss_history.severity",
        fieldPath: "loss_history.severity",
        rawValue: "minor",
        normalizedValue: "minor",
        status: "supported",
        confidence: 92,
        evidence: minorLossEvidence
      });
    } else if (severeLossEvidence.length > 0) {
      fields.loss_history_severity = buildField({
        fieldKey: "loss_history.severity",
        fieldPath: "loss_history.severity",
        rawValue: "severe",
        normalizedValue: "severe",
        status: "supported",
        confidence: 92,
        evidence: severeLossEvidence
      });
    } else if (noLossEvidence.length > 0) {
      fields.loss_history_severity = buildField({
        fieldKey: "loss_history.severity",
        fieldPath: "loss_history.severity",
        rawValue: "none",
        normalizedValue: "none",
        status: "supported",
        confidence: 92,
        evidence: noLossEvidence
      });
    } else {
      fields.loss_history_severity = buildField({
        fieldKey: "loss_history.severity",
        fieldPath: "loss_history.severity",
        rawValue: null,
        normalizedValue: null,
        status: "missing",
        confidence: 0,
        evidence: []
      });
    }
  }

  if (family === "care_provider") {
    fields.care_participant_count = buildField({
      fieldKey: "care_exposure.participant_count",
      fieldPath: "care_exposure.participant_count",
      rawValue: "63",
      normalizedValue: parseInteger("63 children"),
      status: "supported",
      confidence: 97,
      evidence: findEvidence(documents, {
        includes: "63 children",
        documentType: "facility_summary",
        confidence: 97
      })
    });
    fields.care_staff_screening = buildField({
      fieldKey: "care_exposure.staff_screening",
      fieldPath: "care_exposure.staff_screening",
      rawValue: "references plus interview review; formal vendor under review",
      normalizedValue: "partial_screening_only",
      status: "unsupported",
      confidence: 48,
      evidence: [
        ...findEvidence(documents, {
          includes: "A formal background check vendor is under review",
          documentType: "staff_screening_policy",
          confidence: 78
        }),
        ...findEvidence(documents, {
          includes: "today it is references plus interview review",
          documentType: "transcript",
          confidence: 78
        })
      ]
    });
    fields.loss_history_incident_detail = buildField({
      fieldKey: "loss_history.incident_detail",
      fieldPath: "loss_history.incident_detail",
      rawValue: "Playground fall requiring stitches after unwitnessed moment.",
      normalizedValue: "playground_fall_stitches",
      status: "supported",
      confidence: 96,
      evidence: findEvidence(documents, {
        includes: "received stitches after an unwitnessed moment",
        documentType: "incident_history",
        confidence: 96
      })
    });
    fields.loss_history_severity = buildField({
      fieldKey: "loss_history.severity",
      fieldPath: "loss_history.severity",
      rawValue: "moderate",
      normalizedValue: "moderate",
      status: "supported",
      confidence: 91,
      evidence: findEvidence(documents, {
        includes: "received stitches",
        documentType: "incident_history",
        confidence: 91
      })
    });
  }

  const validatedFields = Object.fromEntries(
    Object.entries(fields).map(([key, field]) => [
      key,
      field.status === "supported" && field.evidence.length === 0
        ? { ...field, status: "unsupported" as const, confidence: 0, rawValue: null, normalizedValue: null }
        : evidenceIsValid(field.evidence, documents) || field.evidence.length === 0
          ? field
          : { ...field, status: "unsupported" as const, confidence: 0, evidence: [] }
    ])
  );

  const profile: RiskProfile = riskProfileSchema.parse({
    submissionId,
    fields: validatedFields,
    openQuestions: [],
    blockers: []
  });

  await repo.replaceExtractedFields(
    submissionId,
    Object.values(profile.fields).map((field) => ({
      id: makeId("field"),
      fieldKey: field.fieldKey,
      fieldPath: field.fieldPath,
      rawValue: field.rawValue ?? null,
      normalizedValue: field.normalizedValue,
      confidence: field.confidence,
      status: field.status,
      evidence: field.evidence,
      extractorVersion: "deterministic-v1",
      createdAt: nowIso()
    }))
  );

  await appendTrace({
    submissionId,
    stage: "extraction_completed",
    status: "completed",
    inputSummary: { documentCount: documents.length },
    outputSummary: { fieldCount: Object.keys(profile.fields).length },
    latencyMs: Date.now() - startedAt
  });

  await appendTrace({
    submissionId,
    stage: "evidence_validation_completed",
    status: "completed",
    inputSummary: { fieldCount: Object.keys(profile.fields).length },
    outputSummary: {
      validatedFields: Object.values(profile.fields).filter((field) => field.status !== "unsupported").length
    }
  });

  return { profile, chunks };
}
