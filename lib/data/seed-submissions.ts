export type SeedDocument = {
  id: string;
  documentType: string;
  fileName: string;
  rawText: string;
  normalizedText: string;
};

export type SeedSubmission = {
  id: string;
  family: "technology" | "fleet" | "care_provider";
  organization: {
    id: string;
    legalName: string;
    dbaName?: string;
    website?: string;
    industrySlug: string;
  };
  intake: {
    business_name: string;
    entity_type: string;
    states: string[];
    revenue_band: string;
    employee_count: number;
    industry_class: string;
    requested_lines: string[];
    operations_summary: string;
    prior_coverage_status: string;
    loss_history_summary: string;
  };
  documents: SeedDocument[];
  transcript?: SeedDocument;
  readinessStatus: string;
  readinessScore: number;
  gold: {
    required_fields: Record<string, unknown>;
    missing_items: string[];
    top_markets: string[];
    packet_checklist: string[];
  };
};

export const seedSubmissions: SeedSubmission[] = [
  {
    id: "submission_tech_redwood",
    family: "technology",
    organization: {
      id: "org_redwood_ai_ops",
      legalName: "Redwood AI Ops, Inc.",
      website: "https://redwood-ai-ops.test",
      industrySlug: "ai_software"
    },
    intake: {
      business_name: "Redwood AI Ops, Inc.",
      entity_type: "Delaware C-Corp",
      states: ["CA", "NY", "TX"],
      revenue_band: "$1M-$5M",
      employee_count: 24,
      industry_class: "ai_software",
      requested_lines: ["Tech E&O", "Cyber", "General Liability"],
      operations_summary: "B2B AI workflow platform for enterprise operations teams.",
      prior_coverage_status: "Currently insured with GL and Tech E&O; adding cyber.",
      loss_history_summary: "No known claims in the last three years."
    },
    documents: [
      {
        id: "doc_redwood_prior_policy",
        documentType: "prior_policy",
        fileName: "prior_policy.txt",
        rawText:
          "Named insured: Redwood AI Ops, Inc. Prior coverages include General Liability and Technology E&O. Policy period ended 2026-02-01. No claims reported during the prior term.",
        normalizedText:
          "named insured: redwood ai ops, inc. prior coverages include general liability and technology e&o. policy period ended 2026-02-01. no claims reported during the prior term."
      },
      {
        id: "doc_redwood_contract",
        documentType: "contract",
        fileName: "enterprise_msa.txt",
        rawText:
          "The vendor must maintain $2M General Liability and $1M Technology Errors and Omissions coverage. Services include AI workflow automation for enterprise operations teams that process internal operational data.",
        normalizedText:
          "the vendor must maintain $2m general liability and $1m technology errors and omissions coverage. services include ai workflow automation for enterprise operations teams that process internal operational data."
      },
      {
        id: "doc_redwood_loss",
        documentType: "loss_history",
        fileName: "loss_statement.txt",
        rawText: "No known claims or incidents were reported in the last three policy years.",
        normalizedText: "no known claims or incidents were reported in the last three policy years."
      },
      {
        id: "doc_redwood_security",
        documentType: "security_questionnaire",
        fileName: "security_questionnaire_summary.txt",
        rawText:
          "Security questionnaire requested. Response pending from insured. Multi-factor authentication, backups, and vendor review controls were not documented in the submission package.",
        normalizedText:
          "security questionnaire requested. response pending from insured. multi-factor authentication, backups, and vendor review controls were not documented in the submission package."
      }
    ],
    transcript: {
      id: "doc_redwood_transcript",
      documentType: "transcript",
      fileName: "intake_call.txt",
      rawText:
        "Broker: What does Redwood AI Ops do? Client: We sell B2B AI workflow software to enterprise operations teams. Broker: Any current security controls document? Client: Not ready yet, but we can send one.",
      normalizedText:
        "broker: what does redwood ai ops do? client: we sell b2b ai workflow software to enterprise operations teams. broker: any current security controls document? client: not ready yet, but we can send one."
    },
    readinessStatus: "needs_info",
    readinessScore: 72,
    gold: {
      required_fields: {
        business_name: "Redwood AI Ops, Inc.",
        revenue_band: "$1M-$5M",
        states: ["CA", "NY", "TX"],
        requested_lines: ["Tech E&O", "Cyber", "General Liability"]
      },
      missing_items: ["cyber_exposure.security_controls"],
      top_markets: ["redwood_tech_specialty", "northstar_digital_risks", "mainstreet_package_es"],
      packet_checklist: [
        "business_snapshot",
        "requested_lines",
        "operations_narrative",
        "open_blockers",
        "recommended_markets",
        "evidence_appendix"
      ]
    }
  },
  {
    id: "submission_fleet_bluehaul",
    family: "fleet",
    organization: {
      id: "org_bluehaul_logistics",
      legalName: "BlueHaul Logistics LLC",
      website: "https://bluehaul-logistics.test",
      industrySlug: "trucking"
    },
    intake: {
      business_name: "BlueHaul Logistics LLC",
      entity_type: "Texas LLC",
      states: ["TX", "GA"],
      revenue_band: "$5M-$10M",
      employee_count: 38,
      industry_class: "trucking",
      requested_lines: ["Commercial Auto", "General Liability", "Umbrella"],
      operations_summary: "Regional refrigerated freight operator serving grocery distributors in Texas and the Southeast.",
      prior_coverage_status: "Currently insured; shopping renewal due fleet growth.",
      loss_history_summary: "Two minor auto losses in the prior three years; no severe losses reported."
    },
    documents: [
      {
        id: "doc_bluehaul_vehicle_schedule",
        documentType: "vehicle_schedule",
        fileName: "vehicle_schedule.txt",
        rawText:
          "BlueHaul Logistics LLC schedules 18 power units and 24 refrigerated trailers. Vehicles are primarily garaged in Dallas, Texas.",
        normalizedText:
          "bluehaul logistics llc schedules 18 power units and 24 refrigerated trailers. vehicles are primarily garaged in dallas, texas."
      },
      {
        id: "doc_bluehaul_loss_run",
        documentType: "loss_run",
        fileName: "loss_run.txt",
        rawText:
          "Loss run summary: 2024 backing incident, paid $6,200. 2025 windshield claim, paid $1,100. No catastrophic auto losses noted.",
        normalizedText:
          "loss run summary: 2024 backing incident, paid $6,200. 2025 windshield claim, paid $1,100. no catastrophic auto losses noted."
      },
      {
        id: "doc_bluehaul_ops",
        documentType: "operations_summary",
        fileName: "operations_summary.txt",
        rawText:
          "Operations include regional refrigerated freight for grocery distribution. Commodities are non-hazardous. Driver hiring and MVR review are handled internally.",
        normalizedText:
          "operations include regional refrigerated freight for grocery distribution. commodities are non-hazardous. driver hiring and mvr review are handled internally."
      }
    ],
    transcript: {
      id: "doc_bluehaul_transcript",
      documentType: "transcript",
      fileName: "fleet_intake_call.txt",
      rawText:
        "Broker: What is your typical radius? Client: We usually stay regional but I do not have the exact mileage summary in front of me. Broker: Can you send the current driver schedule? Client: Yes, that is still being compiled.",
      normalizedText:
        "broker: what is your typical radius? client: we usually stay regional but i do not have the exact mileage summary in front of me. broker: can you send the current driver schedule? client: yes, that is still being compiled."
    },
    readinessStatus: "needs_info",
    readinessScore: 64,
    gold: {
      required_fields: {
        business_name: "BlueHaul Logistics LLC",
        "fleet_exposure.vehicle_count": 18,
        states: ["TX", "GA"],
        requested_lines: ["Commercial Auto", "General Liability", "Umbrella"]
      },
      missing_items: ["fleet_exposure.operating_radius", "fleet_exposure.driver_schedule"],
      top_markets: ["atlas_fleet_casualty", "mainstreet_package_es"],
      packet_checklist: [
        "business_snapshot",
        "operations_narrative",
        "loss_history",
        "open_blockers",
        "recommended_markets",
        "evidence_appendix"
      ]
    }
  },
  {
    id: "submission_care_littlesprout",
    family: "care_provider",
    organization: {
      id: "org_little_sprout_learning",
      legalName: "Little Sprout Learning Center",
      website: "https://little-sprout-learning.test",
      industrySlug: "daycare"
    },
    intake: {
      business_name: "Little Sprout Learning Center",
      entity_type: "Pennsylvania nonprofit",
      states: ["PA"],
      revenue_band: "$500K-$1M",
      employee_count: 19,
      industry_class: "daycare",
      requested_lines: ["General Liability", "Property", "Professional Liability", "Abuse and Molestation", "Umbrella"],
      operations_summary: "Licensed daycare center serving infants through pre-K with one primary facility and an outdoor play area.",
      prior_coverage_status: "Currently insured and seeking broader abuse and molestation coverage.",
      loss_history_summary: "One prior playground supervision incident noted by staff."
    },
    documents: [
      {
        id: "doc_sprout_facility",
        documentType: "facility_summary",
        fileName: "facility_summary.txt",
        rawText:
          "Little Sprout Learning Center operates one licensed daycare facility in Philadelphia, Pennsylvania. Current enrollment is 63 children across infant, toddler, and pre-K classrooms.",
        normalizedText:
          "little sprout learning center operates one licensed daycare facility in philadelphia, pennsylvania. current enrollment is 63 children across infant, toddler, and pre-k classrooms."
      },
      {
        id: "doc_sprout_screening",
        documentType: "staff_screening_policy",
        fileName: "staff_screening_policy.txt",
        rawText:
          "All new hires complete interviews and reference checks. A formal background check vendor is under review for the next policy term.",
        normalizedText:
          "all new hires complete interviews and reference checks. a formal background check vendor is under review for the next policy term."
      },
      {
        id: "doc_sprout_incident",
        documentType: "incident_history",
        fileName: "incident_history.txt",
        rawText:
          "Incident memo: In April 2025 a child fell on the playground and received stitches after an unwitnessed moment near the climbing area. Corrective action included updated staff positioning rules.",
        normalizedText:
          "incident memo: in april 2025 a child fell on the playground and received stitches after an unwitnessed moment near the climbing area. corrective action included updated staff positioning rules."
      },
      {
        id: "doc_sprout_prior_policy",
        documentType: "prior_policy",
        fileName: "prior_policy.txt",
        rawText:
          "Prior package included General Liability and Property coverage. Abuse and Molestation sublimit was lower than current contract requirements.",
        normalizedText:
          "prior package included general liability and property coverage. abuse and molestation sublimit was lower than current contract requirements."
      }
    ],
    transcript: {
      id: "doc_sprout_transcript",
      documentType: "transcript",
      fileName: "care_intake_call.txt",
      rawText:
        "Broker: Are full criminal background checks in place today? Client: We are between vendors, so today it is references plus interview review. Broker: Tell me about the prior incident. Client: A child needed stitches after a playground fall, but we updated supervision procedures right away.",
      normalizedText:
        "broker: are full criminal background checks in place today? client: we are between vendors, so today it is references plus interview review. broker: tell me about the prior incident. client: a child needed stitches after a playground fall, but we updated supervision procedures right away."
    },
    readinessStatus: "needs_info",
    readinessScore: 58,
    gold: {
      required_fields: {
        business_name: "Little Sprout Learning Center",
        "care_exposure.participant_count": 63,
        states: ["PA"],
        requested_lines: ["General Liability", "Property", "Professional Liability", "Abuse and Molestation", "Umbrella"]
      },
      missing_items: ["care_exposure.staff_screening", "loss_history.incident_detail_review"],
      top_markets: ["carebridge_specialty", "mainstreet_package_es"],
      packet_checklist: [
        "business_snapshot",
        "operations_narrative",
        "open_blockers",
        "recommended_markets",
        "draft_underwriter_email",
        "evidence_appendix"
      ]
    }
  }
];
