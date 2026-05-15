const industryLabels: Record<string, string> = {
  ai_software: "AI software",
  trucking: "Trucking / fleet",
  daycare: "Daycare / care provider",
  fleet_services: "Fleet services",
  saas: "SaaS",
  digital_services: "Digital services"
};

const marketNameMap: Record<string, string> = {
  market_redwood_tech_specialty: "Redwood Tech Specialty",
  redwood_tech_specialty: "Redwood Tech Specialty",
  market_northstar_digital_risks: "Northstar Digital Risks",
  northstar_digital_risks: "Northstar Digital Risks",
  market_mainstreet_package_es: "MainStreet Package E&S",
  mainstreet_package_es: "MainStreet Package E&S",
  market_atlas_fleet_casualty: "Atlas Fleet Casualty",
  atlas_fleet_casualty: "Atlas Fleet Casualty",
  market_towguard_garage_auto: "TowGuard Garage and Auto",
  towguard_garage_auto: "TowGuard Garage and Auto",
  market_carebridge_specialty: "CareBridge Specialty",
  carebridge_specialty: "CareBridge Specialty"
};

const fieldLabelMap: Record<string, string> = {
  business_name: "Business name",
  entity_type: "Entity type",
  states: "States of operation",
  revenue_band: "Revenue band",
  employee_count: "Employee count",
  industry_class: "Industry class",
  requested_lines: "Requested lines",
  operations_summary: "Operations summary",
  prior_coverage_status: "Prior coverage status",
  loss_history_summary: "Loss history summary",
  contractual_gl_limit: "Contractual GL limit",
  "cyber_exposure.security_controls": "Security controls evidence",
  "loss_history.severity": "Loss history severity",
  "fleet_exposure.vehicle_count": "Fleet vehicle count",
  "fleet_exposure.trailer_count": "Fleet trailer count",
  "fleet_exposure.operating_radius": "Operating radius",
  "fleet_exposure.driver_schedule": "Driver schedule",
  "care_exposure.participant_count": "Participant count",
  "care_exposure.staff_screening": "Staff screening process",
  "loss_history.incident_detail": "Incident detail"
};

const statusLabelMap: Record<string, string> = {
  draft: "Draft",
  seeded: "Seeded demo case",
  market_ready: "Ready to market",
  needs_info: "Needs more submission detail",
  not_market_ready: "Not ready to market",
  needs_review: "Needs reviewer sign-off",
  eligible: "Eligible",
  ineligible: "Excluded",
  blocker: "Blocker",
  important: "Important follow-up",
  nice_to_have: "Nice to have",
  overridden: "Reviewer override",
  contradicted: "Conflicting evidence",
  unsupported: "Needs confirmation",
  missing: "Missing support",
  low_confidence: "Low confidence",
  supported: "Supported",
  reviewed: "Reviewed",
  completed: "Completed",
  started: "In progress",
  failed: "Failed",
  transcript: "Transcript",
  operations_summary: "Operations summary",
  supporting_doc: "Supporting document",
  loss_run: "Loss run",
  application: "Application",
  quote_request: "Quote request"
};

export function formatIndustryLabel(value: string) {
  return industryLabels[value] ?? value.replaceAll("_", " ");
}

export function formatMarketName(value: string) {
  return marketNameMap[value] ?? value.replaceAll("_", " ");
}

export function formatFieldLabel(value: string) {
  return fieldLabelMap[value] ?? value.replaceAll(".", " / ").replaceAll("_", " ");
}

export function formatStatusLabel(value: string) {
  return statusLabelMap[value] ?? value.replaceAll("_", " ");
}

export function formatDocumentTypeLabel(value: string) {
  return statusLabelMap[value] ?? value.replaceAll("_", " ");
}

export function formatFieldValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "Needs confirmation";
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object" && "conflictingValues" in (value as Record<string, unknown>)) {
    const values = (value as { conflictingValues?: unknown[] }).conflictingValues ?? [];
    return values.map((item) => String(item)).join(" vs ");
  }
  return String(value);
}

export function formatMoneyCompact(value: unknown) {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "Needs confirmation";
  if (amount % 1_000_000 === 0) {
    return `$${amount / 1_000_000}M`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

export function withIndefiniteArticle(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return value;
  const first = trimmed[0]?.toLowerCase();
  const article = ["a", "e", "i", "o", "u"].includes(first) ? "an" : "a";
  return `${article} ${trimmed}`;
}
