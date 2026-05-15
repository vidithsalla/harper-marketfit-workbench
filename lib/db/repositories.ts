import { and, desc, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db/client";
import {
  documentChunks,
  documents,
  evalRuns,
  extractedFields,
  marketMatches,
  marketRules,
  markets,
  missingItems,
  organizations,
  packets,
  reviewEvents,
  submissions,
  traceEvents
} from "@/lib/db/schema";

export function jsonStringify(value: unknown) {
  return JSON.stringify(value ?? null);
}

export function jsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function nowIso() {
  return new Date().toISOString();
}

export function makeId(prefix: string) {
  return `${prefix}_${randomUUID()}`;
}

export const repo = {
  async clearAll(options?: { preserveEvalRuns?: boolean; preserveReviewEvents?: boolean }) {
    const db = getDb();
    await db.delete(documentChunks);
    await db.delete(documents);
    await db.delete(extractedFields);
    await db.delete(missingItems);
    await db.delete(marketMatches);
    await db.delete(marketRules);
    await db.delete(markets);
    await db.delete(packets);
    if (!options?.preserveReviewEvents) {
      await db.delete(reviewEvents);
    }
    await db.delete(traceEvents);
    await db.delete(submissions);
    await db.delete(organizations);
    if (!options?.preserveEvalRuns) {
      await db.delete(evalRuns);
    }
  },

  async listSubmissions() {
    const db = getDb();
    const rows = await db.select().from(submissions).orderBy(desc(submissions.createdAt));
    return rows.map((row) => ({
      ...row,
      intake: jsonParse<Record<string, unknown>>(row.intakeJson, {}),
      states: jsonParse<string[]>(row.statesJson, []),
      requestedCoverages: jsonParse<string[]>(row.requestedCoveragesJson, [])
    }));
  },

  async createSubmission(input: {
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
  }) {
    const db = getDb();
    const timestamp = nowIso();
    const organizationId = makeId("org");
    const submissionId = makeId("submission");
    const family =
      input.intake.industryClass === "ai_software"
        ? "technology"
        : input.intake.industryClass === "trucking"
          ? "fleet"
          : input.intake.industryClass === "daycare"
            ? "care_provider"
            : "general";

    await db.insert(organizations).values({
      id: organizationId,
      legalName: input.intake.businessName,
      dbaName: null,
      website: null,
      industrySlug: input.intake.industryClass,
      createdAt: timestamp
    });

    await db.insert(submissions).values({
      id: submissionId,
      organizationId,
      status: "draft",
      intakeJson: jsonStringify({
        business_name: input.intake.businessName,
        entity_type: input.intake.entityType,
        states: input.intake.states,
        revenue_band: input.intake.revenueBand,
        employee_count: input.intake.employeeCount,
        industry_class: input.intake.industryClass,
        requested_lines: input.intake.requestedLines,
        operations_summary: input.intake.operationsSummary,
        prior_coverage_status: input.intake.priorCoverageStatus,
        loss_history_summary: input.intake.lossHistorySummary,
        family
      }),
      statesJson: jsonStringify(input.intake.states),
      requestedCoveragesJson: jsonStringify(input.intake.requestedLines),
      annualRevenueBand: input.intake.revenueBand,
      employeeCount: input.intake.employeeCount,
      operationsSummary: input.intake.operationsSummary,
      readinessStatus: "needs_info",
      readinessScore: 50,
      createdAt: timestamp,
      updatedAt: timestamp
    });

    const docs = [
      ...input.documents.map((document) => ({
        id: makeId("doc"),
        submissionId,
        documentType: document.documentType,
        fileName: document.fileName,
        rawText: document.rawText,
        normalizedText: document.rawText.toLowerCase().replace(/\s+/g, " ").trim(),
        parseStatus: "parsed",
        uploadedAt: timestamp
      })),
      ...(input.transcript?.rawText
        ? [
            {
              id: makeId("doc"),
              submissionId,
              documentType: "transcript",
              fileName: input.transcript.fileName,
              rawText: input.transcript.rawText,
              normalizedText: input.transcript.rawText.toLowerCase().replace(/\s+/g, " ").trim(),
              parseStatus: "parsed",
              uploadedAt: timestamp
            }
          ]
        : [])
    ];

    if (docs.length > 0) {
      await db.insert(documents).values(docs);
    }

    return submissionId;
  },

  async listMarkets() {
    const db = getDb();
    const marketRows = await db.select().from(markets);
    const ruleRows = await db.select().from(marketRules);

    return marketRows.map((market) => ({
      ...market,
      coverageLines: jsonParse<string[]>(market.coverageLinesJson, []),
      allowedIndustries: jsonParse<string[]>(market.allowedIndustriesJson, []),
      allowedStates: jsonParse<string[]>(market.allowedStatesJson, []),
      rules: ruleRows
        .filter((rule) => rule.marketId === market.id)
        .map((rule) => ({
          ...rule,
          condition: jsonParse<Record<string, unknown>>(rule.conditionJson, {})
        }))
    }));
  },

  async seedMarket(input: {
    id: string;
    code: string;
    name: string;
    marketType: string;
    coverageLines: string[];
    allowedIndustries: string[];
    allowedStates: string[];
    hardRules: Array<{ id: string; ruleKind: string; ruleKey: string; condition: Record<string, unknown>; failReason?: string }>;
    softPreferences: Array<{ id: string; ruleKind: string; ruleKey: string; condition: Record<string, unknown>; weight: number; reason: string }>;
  }) {
    const db = getDb();

    await db.insert(markets).values({
      id: input.id,
      code: input.code,
      name: input.name,
      marketType: input.marketType,
      coverageLinesJson: jsonStringify(input.coverageLines),
      allowedIndustriesJson: jsonStringify(input.allowedIndustries),
      allowedStatesJson: jsonStringify(input.allowedStates),
      active: true
    });

    if (input.hardRules.length > 0) {
      await db.insert(marketRules).values(
        input.hardRules.map((rule) => ({
          id: rule.id,
          marketId: input.id,
          ruleKind: rule.ruleKind,
          ruleKey: rule.ruleKey,
          conditionJson: jsonStringify(rule.condition),
          failReason: rule.failReason ?? null,
          weight: null,
          reason: null
        }))
      );
    }

    if (input.softPreferences.length > 0) {
      await db.insert(marketRules).values(
        input.softPreferences.map((rule) => ({
          id: rule.id,
          marketId: input.id,
          ruleKind: rule.ruleKind,
          ruleKey: rule.ruleKey,
          conditionJson: jsonStringify(rule.condition),
          failReason: null,
          weight: rule.weight,
          reason: rule.reason
        }))
      );
    }
  },

  async seedSubmission(input: {
    organization: {
      id: string;
      legalName: string;
      dbaName?: string;
      website?: string;
      industrySlug: string;
    };
    submission: {
      id: string;
      status: string;
      intake: Record<string, unknown>;
      states: string[];
      requestedCoverages: string[];
      annualRevenueBand?: string;
      employeeCount?: number;
      operationsSummary: string;
      readinessStatus: string;
      readinessScore: number;
    };
    documents: Array<{
      id: string;
      documentType: string;
      fileName: string;
      rawText: string;
      normalizedText: string;
    }>;
  }) {
    const db = getDb();
    const timestamp = nowIso();

    await db.insert(organizations).values({
      id: input.organization.id,
      legalName: input.organization.legalName,
      dbaName: input.organization.dbaName ?? null,
      website: input.organization.website ?? null,
      industrySlug: input.organization.industrySlug,
      createdAt: timestamp
    });

    await db.insert(submissions).values({
      id: input.submission.id,
      organizationId: input.organization.id,
      status: input.submission.status,
      intakeJson: jsonStringify(input.submission.intake),
      statesJson: jsonStringify(input.submission.states),
      requestedCoveragesJson: jsonStringify(input.submission.requestedCoverages),
      annualRevenueBand: input.submission.annualRevenueBand ?? null,
      employeeCount: input.submission.employeeCount ?? null,
      operationsSummary: input.submission.operationsSummary,
      readinessStatus: input.submission.readinessStatus,
      readinessScore: input.submission.readinessScore,
      createdAt: timestamp,
      updatedAt: timestamp
    });

    if (input.documents.length > 0) {
      await db.insert(documents).values(
        input.documents.map((doc) => ({
          id: doc.id,
          submissionId: input.submission.id,
          documentType: doc.documentType,
          fileName: doc.fileName,
          rawText: doc.rawText,
          normalizedText: doc.normalizedText,
          parseStatus: "parsed",
          uploadedAt: timestamp
        }))
      );
    }
  },

  async getSubmission(id: string) {
    const db = getDb();
    const row = await db.query.submissions.findFirst({ where: eq(submissions.id, id) });
    if (!row) return null;

    const organization = await db.query.organizations.findFirst({
      where: eq(organizations.id, row.organizationId)
    });

    const submissionDocuments = await db
      .select()
      .from(documents)
      .where(eq(documents.submissionId, id));

    const submissionChunks = await db
      .select()
      .from(documentChunks)
      .where(eq(documentChunks.submissionId, id));

    const fields = await db.select().from(extractedFields).where(eq(extractedFields.submissionId, id));
    const blockers = await db.select().from(missingItems).where(eq(missingItems.submissionId, id));
    const matches = await db.select().from(marketMatches).where(eq(marketMatches.submissionId, id));
    const allMarkets = await db.select().from(markets);
    const packet = await db.query.packets.findFirst({ where: eq(packets.submissionId, id) });
    const reviews = await db
      .select()
      .from(reviewEvents)
      .where(eq(reviewEvents.submissionId, id))
      .orderBy(desc(reviewEvents.createdAt));
    const traces = await db
      .select()
      .from(traceEvents)
      .where(eq(traceEvents.submissionId, id))
      .orderBy(desc(traceEvents.createdAt));

    return {
      ...row,
      intake: jsonParse<Record<string, unknown>>(row.intakeJson, {}),
      states: jsonParse<string[]>(row.statesJson, []),
      requestedCoverages: jsonParse<string[]>(row.requestedCoveragesJson, []),
      organization,
      documents: submissionDocuments,
      chunks: submissionChunks,
      fields: fields.map((field) => ({
        ...field,
        normalizedValue: jsonParse(field.normalizedValueJson, null),
        evidence: jsonParse(field.evidenceJson, [])
      })),
      blockers: blockers.map((item) => ({
        ...item,
        affectedMarkets: jsonParse<string[]>(item.affectedMarketsJson, []),
        linkedFieldKeys: jsonParse<string[]>(item.linkedFieldKeysJson, [])
      })),
      matches: matches.map((match) => ({
        ...match,
        marketName: allMarkets.find((market) => market.id === match.marketId)?.name ?? match.marketId,
        hardFailReasons: jsonParse<string[]>(match.hardFailReasonsJson, []),
        requiredNextItems: jsonParse<string[]>(match.requiredNextItemsJson, []),
        explanation: jsonParse<Record<string, unknown>>(match.explanationJson, {})
      })),
      packet: packet
        ? {
            ...packet,
            packetJsonParsed: jsonParse<Record<string, unknown>>(packet.packetJson, {})
          }
        : null,
      reviews: reviews.map((event) => ({
        ...event,
        before: jsonParse(event.beforeJson, null),
        after: jsonParse(event.afterJson, null)
      })),
      traces: traces.map((trace) => ({
        ...trace,
        inputSummary: jsonParse(trace.inputSummaryJson, {}),
        outputSummary: jsonParse(trace.outputSummaryJson, {}),
        modelConfig: jsonParse(trace.modelConfigJson, null)
      }))
    };
  },

  async replaceDocumentChunks(
    submissionId: string,
    chunks: Array<{
      id: string;
      documentId: string;
      submissionId: string;
      chunkIndex: number;
      text: string;
      charStart: number;
      charEnd: number;
      metadata: Record<string, unknown>;
    }>
  ) {
    const db = getDb();
    await db.delete(documentChunks).where(eq(documentChunks.submissionId, submissionId));
    if (chunks.length === 0) return;
    await db.insert(documentChunks).values(
      chunks.map((chunk) => ({
        id: chunk.id,
        documentId: chunk.documentId,
        submissionId: chunk.submissionId,
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
        charStart: chunk.charStart,
        charEnd: chunk.charEnd,
        metadataJson: jsonStringify(chunk.metadata)
      }))
    );
  },

  async replaceExtractedFields(
    submissionId: string,
    fields: Array<{
      id: string;
      fieldKey: string;
      fieldPath: string;
      rawValue: string | null;
      normalizedValue: unknown;
      confidence: number;
      status: string;
      evidence: unknown[];
      extractorVersion: string;
      reviewedAt?: string | null;
      createdAt: string;
    }>
  ) {
    const db = getDb();
    await db.delete(extractedFields).where(eq(extractedFields.submissionId, submissionId));
    if (fields.length === 0) return;
    await db.insert(extractedFields).values(
      fields.map((field) => ({
        id: field.id,
        submissionId,
        fieldKey: field.fieldKey,
        fieldPath: field.fieldPath,
        rawValue: field.rawValue,
        normalizedValueJson: jsonStringify(field.normalizedValue),
        confidence: field.confidence,
        status: field.status,
        evidenceJson: jsonStringify(field.evidence),
        extractorVersion: field.extractorVersion,
        reviewedAt: field.reviewedAt ?? null,
        createdAt: field.createdAt
      }))
    );
  },

  async replaceMissingItems(
    submissionId: string,
    items: Array<{
      id: string;
      itemKey: string;
      severity: string;
      reason: string;
      affectedMarkets: string[];
      suggestedQuestion?: string | null;
      linkedFieldKeys: string[];
    }>
  ) {
    const db = getDb();
    await db.delete(missingItems).where(eq(missingItems.submissionId, submissionId));
    if (items.length === 0) return;
    await db.insert(missingItems).values(
      items.map((item) => ({
        id: item.id,
        submissionId,
        itemKey: item.itemKey,
        severity: item.severity,
        reason: item.reason,
        affectedMarketsJson: jsonStringify(item.affectedMarkets),
        suggestedQuestion: item.suggestedQuestion ?? null,
        linkedFieldKeysJson: jsonStringify(item.linkedFieldKeys),
        resolvedAt: null
      }))
    );
  },

  async replaceMarketMatches(
    submissionId: string,
    matches: Array<{
      id: string;
      marketId: string;
      eligibilityStatus: string;
      rank: number | null;
      hardFailReasons: string[];
      requiredNextItems: string[];
      softScore: number;
      explanation: Record<string, unknown>;
      rationale: string;
      matchedAt: string;
    }>
  ) {
    const db = getDb();
    await db.delete(marketMatches).where(eq(marketMatches.submissionId, submissionId));
    if (matches.length === 0) return;
    await db.insert(marketMatches).values(
      matches.map((match) => ({
        id: match.id,
        submissionId,
        marketId: match.marketId,
        eligibilityStatus: match.eligibilityStatus,
        rank: match.rank,
        hardFailReasonsJson: jsonStringify(match.hardFailReasons),
        requiredNextItemsJson: jsonStringify(match.requiredNextItems),
        softScore: match.softScore,
        explanationJson: jsonStringify(match.explanation),
        rationale: match.rationale,
        matchedAt: match.matchedAt
      }))
    );
  },

  async savePacket(
    submissionId: string,
    packet: {
      id: string;
      version: number;
      packetJson: Record<string, unknown>;
      packetMarkdown: string;
      status: string;
      generatedAt: string;
    }
  ) {
    const db = getDb();
    await db.delete(packets).where(eq(packets.submissionId, submissionId));
    await db.insert(packets).values({
      id: packet.id,
      submissionId,
      version: packet.version,
      packetJson: jsonStringify(packet.packetJson),
      packetMarkdown: packet.packetMarkdown,
      status: packet.status,
      generatedAt: packet.generatedAt
    });
  },

  async addTrace(
    submissionId: string,
    trace: {
      id: string;
      stage: string;
      status: string;
      inputSummary: Record<string, unknown>;
      outputSummary: Record<string, unknown>;
      modelConfig?: Record<string, unknown> | null;
      latencyMs?: number | null;
      createdAt: string;
    }
  ) {
    const db = getDb();
    await db.insert(traceEvents).values({
      id: trace.id,
      submissionId,
      stage: trace.stage,
      status: trace.status,
      inputSummaryJson: jsonStringify(trace.inputSummary),
      outputSummaryJson: jsonStringify(trace.outputSummary),
      modelConfigJson: jsonStringify(trace.modelConfig ?? null),
      latencyMs: trace.latencyMs ?? null,
      createdAt: trace.createdAt
    });
  },

  async clearTraces(submissionId: string) {
    const db = getDb();
    await db.delete(traceEvents).where(eq(traceEvents.submissionId, submissionId));
  },

  async addReviewEvent(input: {
    id: string;
    submissionId: string;
    actorRole: string;
    action: string;
    targetType: string;
    targetId: string;
    before: unknown;
    after: unknown;
    comment?: string | null;
    createdAt: string;
  }) {
    const db = getDb();
    await db.insert(reviewEvents).values({
      id: input.id,
      submissionId: input.submissionId,
      actorRole: input.actorRole,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId,
      beforeJson: jsonStringify(input.before),
      afterJson: jsonStringify(input.after),
      comment: input.comment ?? null,
      createdAt: input.createdAt
    });
  },

  async updateSubmissionReadiness(submissionId: string, readinessStatus: string, readinessScore: number) {
    const db = getDb();
    await db
      .update(submissions)
      .set({
        readinessStatus,
        readinessScore,
        updatedAt: nowIso()
      })
      .where(eq(submissions.id, submissionId));
  },

  async updateExtractedField(
    submissionId: string,
    fieldKey: string,
    patch: {
      rawValue?: string | null;
      normalizedValue?: unknown;
      confidence?: number;
      status?: string;
      reviewedAt?: string | null;
    }
  ) {
    const db = getDb();
    await db
      .update(extractedFields)
      .set({
        rawValue: patch.rawValue,
        normalizedValueJson:
          patch.normalizedValue === undefined ? undefined : jsonStringify(patch.normalizedValue),
        confidence: patch.confidence,
        status: patch.status,
        reviewedAt: patch.reviewedAt
      })
      .where(and(eq(extractedFields.submissionId, submissionId), eq(extractedFields.fieldKey, fieldKey)));

    const row = await db.select().from(extractedFields).where(eq(extractedFields.submissionId, submissionId));

    return row.find((item) => item.fieldKey === fieldKey) ?? null;
  },

  async updatePacketStatus(submissionId: string, status: string) {
    const db = getDb();
    await db.update(packets).set({ status }).where(eq(packets.submissionId, submissionId));
  },

  async saveEvalRun(input: { id: string; status: string; summary: Record<string, unknown>; createdAt: string }) {
    const db = getDb();
    await db.insert(evalRuns).values({
      id: input.id,
      status: input.status,
      summaryJson: jsonStringify(input.summary),
      createdAt: input.createdAt
    });
  },

  async latestEvalRun() {
    const db = getDb();
    const run = await db.query.evalRuns.findFirst({ orderBy: [desc(evalRuns.createdAt)] });
    if (!run) return null;
    return {
      ...run,
      summary: jsonParse<Record<string, unknown>>(run.summaryJson, {})
    };
  },

  async reviewerLabelSummary() {
    const overrides = await this.reviewerLabels();
    const latest = overrides[0] ?? null;
    return {
      labelCount: overrides.length,
      latestLabel: latest
        ? {
            submissionId: latest.submissionId,
            fieldKey: latest.fieldKey,
            correctedValue: latest.correctedValue,
            createdAt: latest.createdAt
          }
        : null,
      availableForRegressionChecks: overrides.length > 0
    };
  },

  async reviewerLabels() {
    const db = getDb();
    const events = await db.select().from(reviewEvents);
    return events
      .filter((event) => event.action === "override_field")
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
      .map((event) => ({
        id: event.id,
        submissionId: event.submissionId,
        fieldKey: event.targetId,
        oldValue:
          (jsonParse<Record<string, unknown> | null>(event.beforeJson, null)?.normalizedValue as unknown) ??
          (jsonParse<Record<string, unknown> | null>(event.beforeJson, null)?.rawValue as unknown) ??
          null,
        correctedValue:
          (jsonParse<Record<string, unknown> | null>(event.afterJson, null)?.normalizedValue as unknown) ??
          (jsonParse<Record<string, unknown> | null>(event.afterJson, null)?.rawValue as unknown) ??
          null,
        reviewerComment: event.comment,
        evidenceReference:
          (jsonParse<Record<string, unknown> | null>(event.beforeJson, null)?.evidence as Array<Record<string, unknown>> | undefined)?.[0] ??
          null,
        before: jsonParse(event.beforeJson, null),
        after: jsonParse(event.afterJson, null),
        createdAt: event.createdAt
      }));
  }
};
