export type SeedMarket = {
  id: string;
  code: string;
  name: string;
  marketType: string;
  coverageLines: string[];
  allowedIndustries: string[];
  allowedStates: string[];
  hardRules: Array<{
    id: string;
    ruleKind: string;
    ruleKey: string;
    condition: Record<string, unknown>;
    failReason?: string;
  }>;
  softPreferences: Array<{
    id: string;
    ruleKind: string;
    ruleKey: string;
    condition: Record<string, unknown>;
    weight: number;
    reason: string;
  }>;
};

export const seedMarkets: SeedMarket[] = [
  {
    id: "market_redwood_tech_specialty",
    code: "redwood_tech_specialty",
    name: "Redwood Tech Specialty",
    marketType: "synthetic",
    coverageLines: ["Tech E&O", "Cyber", "General Liability"],
    allowedIndustries: ["ai_software", "saas", "digital_services"],
    allowedStates: ["CA", "NY", "TX", "WA", "IL"],
    hardRules: [
      {
        id: "rule_redwood_line_supported",
        ruleKind: "line_supported",
        ruleKey: "line_supported",
        condition: { field: "requested_lines", anySupported: true },
        failReason: "Market does not support the requested coverage lines."
      },
      {
        id: "rule_redwood_security_controls",
        ruleKind: "required_field",
        ruleKey: "security_controls_required_for_cyber",
        condition: { requestedLine: "Cyber", requiredField: "cyber_exposure.security_controls" },
        failReason: "Security controls evidence is required for Cyber."
      }
    ],
    softPreferences: [
      {
        id: "pref_redwood_saas_fit",
        ruleKind: "soft_preference",
        ruleKey: "b2b_saas_fit",
        condition: { industry_class: "ai_software" },
        weight: 30,
        reason: "Strong fit for AI software and SaaS risks."
      },
      {
        id: "pref_redwood_clean_loss",
        ruleKind: "soft_preference",
        ruleKey: "clean_loss_history",
        condition: { loss_history_severity: "none" },
        weight: 20,
        reason: "No known prior claims improves fit."
      }
    ]
  },
  {
    id: "market_northstar_digital_risks",
    code: "northstar_digital_risks",
    name: "Northstar Digital Risks",
    marketType: "synthetic",
    coverageLines: ["Tech E&O", "Cyber"],
    allowedIndustries: ["ai_software", "saas", "digital_services"],
    allowedStates: ["CA", "NY", "TX", "MA", "IL"],
    hardRules: [
      {
        id: "rule_northstar_line_supported",
        ruleKind: "line_supported",
        ruleKey: "line_supported",
        condition: { field: "requested_lines", anySupported: true },
        failReason: "Northstar only writes tech E&O and cyber."
      },
      {
        id: "rule_northstar_incident_gate",
        ruleKind: "hard_exclude",
        ruleKey: "severe_data_incident_excluded",
        condition: { field: "loss_history.severity", equals: "severe" },
        failReason: "Unresolved severe data incidents are outside appetite."
      }
    ],
    softPreferences: [
      {
        id: "pref_northstar_vendor_risk",
        ruleKind: "soft_preference",
        ruleKey: "mature_vendor_risk",
        condition: { field: "cyber_exposure.vendor_risk_reviewed", equals: true },
        weight: 20,
        reason: "Mature vendor risk review improves fit."
      }
    ]
  },
  {
    id: "market_mainstreet_package_es",
    code: "mainstreet_package_es",
    name: "MainStreet Package E&S",
    marketType: "synthetic",
    coverageLines: ["General Liability", "Property", "BOP", "Umbrella"],
    allowedIndustries: ["small_business", "ai_software", "daycare", "fleet_services"],
    allowedStates: ["CA", "NY", "TX", "PA", "NJ", "GA", "FL", "NC", "MD", "VA"],
    hardRules: [
      {
        id: "rule_mainstreet_severe_loss",
        ruleKind: "hard_exclude",
        ruleKey: "severe_specialized_loss",
        condition: { field: "loss_history.severity", equals: "severe" },
        failReason: "High-severity specialized risks need a specialist supplement."
      }
    ],
    softPreferences: [
      {
        id: "pref_mainstreet_complete_packet",
        ruleKind: "soft_preference",
        ruleKey: "complete_packet",
        condition: { field: "submission_completeness", gte: 80 },
        weight: 12,
        reason: "Complete packets reduce follow-up burden."
      }
    ]
  },
  {
    id: "market_atlas_fleet_casualty",
    code: "atlas_fleet_casualty",
    name: "Atlas Fleet Casualty",
    marketType: "synthetic",
    coverageLines: ["Commercial Auto", "General Liability", "Umbrella"],
    allowedIndustries: ["trucking", "delivery", "fleet_services"],
    allowedStates: ["TX", "GA", "FL", "NC", "CA"],
    hardRules: [
      {
        id: "rule_atlas_vehicle_count",
        ruleKind: "required_field",
        ruleKey: "vehicle_count_required",
        condition: { requiredField: "fleet_exposure.vehicle_count" },
        failReason: "Vehicle count is required."
      },
      {
        id: "rule_atlas_radius",
        ruleKind: "required_field",
        ruleKey: "radius_required",
        condition: { requiredField: "fleet_exposure.operating_radius" },
        failReason: "Operating radius is required."
      },
      {
        id: "rule_atlas_driver_schedule",
        ruleKind: "required_field",
        ruleKey: "driver_schedule_required",
        condition: { requiredField: "fleet_exposure.driver_schedule" },
        failReason: "Driver schedule is required."
      }
    ],
    softPreferences: [
      {
        id: "pref_atlas_regional_ops",
        ruleKind: "soft_preference",
        ruleKey: "regional_ops",
        condition: { radius_max_miles_lte: 300 },
        weight: 20,
        reason: "Regional operations are a better fit."
      }
    ]
  },
  {
    id: "market_towguard_garage_auto",
    code: "towguard_garage_auto",
    name: "TowGuard Garage and Auto",
    marketType: "synthetic",
    coverageLines: ["Garage", "Auto", "General Liability"],
    allowedIndustries: ["tow", "repair", "vehicle_handlers"],
    allowedStates: ["TX", "GA", "FL", "NC"],
    hardRules: [
      {
        id: "rule_towguard_class_gate",
        ruleKind: "hard_include",
        ruleKey: "garage_exposure_required",
        condition: { field: "industry_class", in: ["tow", "repair", "vehicle_handlers"] },
        failReason: "TowGuard only writes tow, repair, or garage risks."
      }
    ],
    softPreferences: [
      {
        id: "pref_towguard_storage",
        ruleKind: "soft_preference",
        ruleKey: "storage_procedures",
        condition: { field: "fleet_exposure.secure_storage", equals: true },
        weight: 15,
        reason: "Strong vehicle storage procedures improve fit."
      }
    ]
  },
  {
    id: "market_carebridge_specialty",
    code: "carebridge_specialty",
    name: "CareBridge Specialty",
    marketType: "synthetic",
    coverageLines: ["General Liability", "Property", "Professional Liability", "Abuse and Molestation", "Umbrella"],
    allowedIndustries: ["daycare", "adult_care", "assisted_living"],
    allowedStates: ["PA", "NJ", "NY", "VA", "MD"],
    hardRules: [
      {
        id: "rule_carebridge_participant_count",
        ruleKind: "required_field",
        ruleKey: "participant_count_required",
        condition: { requiredField: "care_exposure.participant_count" },
        failReason: "Participant count is required."
      },
      {
        id: "rule_carebridge_screening",
        ruleKind: "required_field",
        ruleKey: "staff_screening_required",
        condition: { requiredField: "care_exposure.staff_screening" },
        failReason: "Staff screening details are required."
      },
      {
        id: "rule_carebridge_incidents",
        ruleKind: "required_field",
        ruleKey: "incident_detail_required",
        condition: { requiredField: "loss_history.incident_detail" },
        failReason: "Prior incident detail is required."
      }
    ],
    softPreferences: [
      {
        id: "pref_carebridge_safety_policy",
        ruleKind: "soft_preference",
        ruleKey: "documented_safety_policy",
        condition: { field: "care_exposure.safety_policy_present", equals: true },
        weight: 25,
        reason: "Documented safety policy improves fit."
      }
    ]
  }
];
