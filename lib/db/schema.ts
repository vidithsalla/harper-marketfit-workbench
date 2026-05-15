import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const organizations = sqliteTable("organizations", {
  id: text("id").primaryKey(),
  legalName: text("legal_name").notNull(),
  dbaName: text("dba_name"),
  website: text("website"),
  industrySlug: text("industry_slug"),
  createdAt: text("created_at").notNull()
});

export const submissions = sqliteTable("submissions", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  status: text("status").notNull(),
  intakeJson: text("intake_json").notNull(),
  statesJson: text("states_json").notNull(),
  requestedCoveragesJson: text("requested_coverages_json").notNull(),
  annualRevenueBand: text("annual_revenue_band"),
  employeeCount: integer("employee_count"),
  operationsSummary: text("operations_summary"),
  readinessStatus: text("readiness_status").notNull().default("needs_info"),
  readinessScore: integer("readiness_score"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const documents = sqliteTable("documents", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  documentType: text("document_type").notNull(),
  fileName: text("file_name").notNull(),
  rawText: text("raw_text").notNull(),
  normalizedText: text("normalized_text").notNull(),
  parseStatus: text("parse_status").notNull(),
  uploadedAt: text("uploaded_at").notNull()
});

export const documentChunks = sqliteTable("document_chunks", {
  id: text("id").primaryKey(),
  documentId: text("document_id").notNull(),
  submissionId: text("submission_id").notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  text: text("text").notNull(),
  charStart: integer("char_start").notNull(),
  charEnd: integer("char_end").notNull(),
  metadataJson: text("metadata_json").notNull()
});

export const extractedFields = sqliteTable("extracted_fields", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  fieldKey: text("field_key").notNull(),
  fieldPath: text("field_path").notNull(),
  rawValue: text("raw_value"),
  normalizedValueJson: text("normalized_value_json"),
  confidence: integer("confidence").notNull(),
  status: text("status").notNull(),
  evidenceJson: text("evidence_json").notNull(),
  extractorVersion: text("extractor_version").notNull(),
  reviewedAt: text("reviewed_at"),
  createdAt: text("created_at").notNull()
});

export const missingItems = sqliteTable("missing_items", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  itemKey: text("item_key").notNull(),
  severity: text("severity").notNull(),
  reason: text("reason").notNull(),
  affectedMarketsJson: text("affected_markets_json").notNull(),
  suggestedQuestion: text("suggested_question"),
  linkedFieldKeysJson: text("linked_field_keys_json").notNull(),
  resolvedAt: text("resolved_at")
});

export const markets = sqliteTable("markets", {
  id: text("id").primaryKey(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  marketType: text("market_type").notNull(),
  coverageLinesJson: text("coverage_lines_json").notNull(),
  allowedIndustriesJson: text("allowed_industries_json").notNull(),
  allowedStatesJson: text("allowed_states_json").notNull(),
  active: integer("active", { mode: "boolean" }).notNull().default(true)
});

export const marketRules = sqliteTable("market_rules", {
  id: text("id").primaryKey(),
  marketId: text("market_id").notNull(),
  ruleKind: text("rule_kind").notNull(),
  ruleKey: text("rule_key").notNull(),
  conditionJson: text("condition_json").notNull(),
  failReason: text("fail_reason"),
  weight: integer("weight"),
  reason: text("reason")
});

export const marketMatches = sqliteTable("market_matches", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  marketId: text("market_id").notNull(),
  eligibilityStatus: text("eligibility_status").notNull(),
  rank: integer("rank"),
  hardFailReasonsJson: text("hard_fail_reasons_json").notNull(),
  requiredNextItemsJson: text("required_next_items_json").notNull(),
  softScore: integer("soft_score").notNull(),
  explanationJson: text("explanation_json").notNull(),
  rationale: text("rationale").notNull(),
  matchedAt: text("matched_at").notNull()
});

export const packets = sqliteTable("packets", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  version: integer("version").notNull(),
  packetJson: text("packet_json").notNull(),
  packetMarkdown: text("packet_markdown").notNull(),
  status: text("status").notNull(),
  generatedAt: text("generated_at").notNull()
});

export const reviewEvents = sqliteTable("review_events", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  actorRole: text("actor_role").notNull(),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  beforeJson: text("before_json"),
  afterJson: text("after_json"),
  comment: text("comment"),
  createdAt: text("created_at").notNull()
});

export const traceEvents = sqliteTable("trace_events", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id").notNull(),
  stage: text("stage").notNull(),
  status: text("status").notNull(),
  inputSummaryJson: text("input_summary_json").notNull(),
  outputSummaryJson: text("output_summary_json").notNull(),
  modelConfigJson: text("model_config_json"),
  latencyMs: integer("latency_ms"),
  createdAt: text("created_at").notNull()
});

export const evalRuns = sqliteTable("eval_runs", {
  id: text("id").primaryKey(),
  status: text("status").notNull(),
  summaryJson: text("summary_json").notNull(),
  createdAt: text("created_at").notNull()
});

export const tables = {
  organizations,
  submissions,
  documents,
  documentChunks,
  extractedFields,
  missingItems,
  markets,
  marketRules,
  marketMatches,
  packets,
  reviewEvents,
  traceEvents,
  evalRuns
};

export type TableMap = typeof tables;
