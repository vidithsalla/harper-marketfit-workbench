import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { sql } from "drizzle-orm";
import { tables } from "@/lib/db/schema";

const dbPath = path.join(process.cwd(), "data", "marketfit-demo.db");

let sqlite: Database.Database | null = null;
let sqliteDb: ReturnType<typeof drizzle<typeof tables>> | null = null;

function getSqliteFile() {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  return dbPath;
}

export function getDbMode() {
  return process.env.DATABASE_URL ? "postgres_best_effort" : "sqlite";
}

export function getDb() {
  if (!sqlite) {
    sqlite = new Database(getSqliteFile());
    sqlite.pragma("journal_mode = WAL");
  }

  if (!sqliteDb) {
    sqliteDb = drizzle(sqlite, { schema: tables });
  }

  return sqliteDb;
}

export async function ensureSchema() {
  const db = getDb();

  await db.run(sql`
    create table if not exists organizations (
      id text primary key,
      legal_name text not null,
      dba_name text,
      website text,
      industry_slug text,
      created_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists submissions (
      id text primary key,
      organization_id text not null,
      status text not null,
      intake_json text not null,
      states_json text not null,
      requested_coverages_json text not null,
      annual_revenue_band text,
      employee_count integer,
      operations_summary text,
      readiness_status text not null default 'needs_info',
      readiness_score integer,
      created_at text not null,
      updated_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists documents (
      id text primary key,
      submission_id text not null,
      document_type text not null,
      file_name text not null,
      raw_text text not null,
      normalized_text text not null,
      parse_status text not null,
      uploaded_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists document_chunks (
      id text primary key,
      document_id text not null,
      submission_id text not null,
      chunk_index integer not null,
      text text not null,
      char_start integer not null,
      char_end integer not null,
      metadata_json text not null
    )
  `);

  await db.run(sql`
    create table if not exists extracted_fields (
      id text primary key,
      submission_id text not null,
      field_key text not null,
      field_path text not null,
      raw_value text,
      normalized_value_json text,
      confidence integer not null,
      status text not null,
      evidence_json text not null,
      extractor_version text not null,
      reviewed_at text,
      created_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists missing_items (
      id text primary key,
      submission_id text not null,
      item_key text not null,
      severity text not null,
      reason text not null,
      affected_markets_json text not null,
      suggested_question text,
      linked_field_keys_json text not null,
      resolved_at text
    )
  `);

  await db.run(sql`
    create table if not exists markets (
      id text primary key,
      code text not null,
      name text not null,
      market_type text not null,
      coverage_lines_json text not null,
      allowed_industries_json text not null,
      allowed_states_json text not null,
      active integer not null default 1
    )
  `);

  await db.run(sql`
    create table if not exists market_rules (
      id text primary key,
      market_id text not null,
      rule_kind text not null,
      rule_key text not null,
      condition_json text not null,
      fail_reason text,
      weight integer,
      reason text
    )
  `);

  await db.run(sql`
    create table if not exists market_matches (
      id text primary key,
      submission_id text not null,
      market_id text not null,
      eligibility_status text not null,
      rank integer,
      hard_fail_reasons_json text not null,
      required_next_items_json text not null,
      soft_score integer not null,
      explanation_json text not null,
      rationale text not null,
      matched_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists packets (
      id text primary key,
      submission_id text not null,
      version integer not null,
      packet_json text not null,
      packet_markdown text not null,
      status text not null,
      generated_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists review_events (
      id text primary key,
      submission_id text not null,
      actor_role text not null,
      action text not null,
      target_type text not null,
      target_id text not null,
      before_json text,
      after_json text,
      comment text,
      created_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists trace_events (
      id text primary key,
      submission_id text not null,
      stage text not null,
      status text not null,
      input_summary_json text not null,
      output_summary_json text not null,
      model_config_json text,
      latency_ms integer,
      created_at text not null
    )
  `);

  await db.run(sql`
    create table if not exists eval_runs (
      id text primary key,
      status text not null,
      summary_json text not null,
      created_at text not null
    )
  `);
}
