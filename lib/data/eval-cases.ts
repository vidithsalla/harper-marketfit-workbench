import { EvalCase } from "@/lib/schema/eval";
import { seedSubmissions } from "@/lib/data/seed-submissions";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const techHero = seedSubmissions.find((item) => item.family === "technology")!;
const fleetHero = seedSubmissions.find((item) => item.family === "fleet")!;
const careHero = seedSubmissions.find((item) => item.family === "care_provider")!;

export const evalCases: EvalCase[] = [
  {
    id: "eval-tech-hero",
    family: "technology",
    difficulty: "incomplete",
    intake: techHero.intake,
    documents: [...techHero.documents, techHero.transcript!],
    gold: {
      requiredFields: techHero.gold.required_fields,
      missingItems: techHero.gold.missing_items,
      topMarkets: techHero.gold.top_markets,
      packetChecklist: techHero.gold.packet_checklist
    }
  },
  {
    id: "eval-fleet-hero",
    family: "fleet",
    difficulty: "incomplete",
    intake: fleetHero.intake,
    documents: [...fleetHero.documents, fleetHero.transcript!],
    gold: {
      requiredFields: fleetHero.gold.required_fields,
      missingItems: fleetHero.gold.missing_items,
      topMarkets: fleetHero.gold.top_markets,
      packetChecklist: fleetHero.gold.packet_checklist
    }
  },
  {
    id: "eval-care-hero",
    family: "care_provider",
    difficulty: "incomplete",
    intake: careHero.intake,
    documents: [...careHero.documents, careHero.transcript!],
    gold: {
      requiredFields: careHero.gold.required_fields,
      missingItems: careHero.gold.missing_items,
      topMarkets: careHero.gold.top_markets,
      packetChecklist: careHero.gold.packet_checklist
    }
  },
  {
    id: "eval-tech-contradictory",
    family: "technology",
    difficulty: "contradictory",
    intake: {
      ...clone(techHero.intake),
      revenue_band: "$5M-$10M"
    },
    documents: [
      ...clone(techHero.documents),
      {
        id: "doc_eval_tech_financial",
        documentType: "financial_summary",
        fileName: "financial_summary.txt",
        rawText: "Annual recurring revenue for the latest year was approximately $2.4M.",
        normalizedText: "annual recurring revenue for the latest year was approximately $2.4m."
      },
      clone(techHero.transcript!)
    ],
    gold: {
      requiredFields: {
        business_name: techHero.intake.business_name,
        revenue_band: "$1M-$5M"
      },
      missingItems: ["revenue_contradiction", "cyber_exposure.security_controls"],
      topMarkets: ["redwood_tech_specialty"],
      packetChecklist: techHero.gold.packet_checklist,
      expectedFailureReason: "Revenue is intentionally marked contradicted and routed to review."
    }
  },
  {
    id: "eval-fleet-cleaner",
    family: "fleet",
    difficulty: "clean",
    intake: clone(fleetHero.intake),
    documents: [
      ...clone(fleetHero.documents),
      {
        id: "doc_eval_fleet_driver_schedule",
        documentType: "driver_schedule",
        fileName: "driver_schedule.txt",
        rawText: "Current driver schedule lists 21 CDL drivers with average tenure of 4.2 years.",
        normalizedText: "current driver schedule lists 21 cdl drivers with average tenure of 4.2 years."
      },
      {
        id: "doc_eval_fleet_radius",
        documentType: "operations_radius",
        fileName: "radius_summary.txt",
        rawText: "Typical operating radius is 240 miles from the Dallas garage location.",
        normalizedText: "typical operating radius is 240 miles from the dallas garage location."
      }
    ],
    gold: {
      requiredFields: {
        business_name: fleetHero.intake.business_name,
        "fleet_exposure.vehicle_count": 18
      },
      missingItems: [],
      topMarkets: ["atlas_fleet_casualty"],
      packetChecklist: fleetHero.gold.packet_checklist
    }
  },
  {
    id: "eval-care-review-heavy",
    family: "care_provider",
    difficulty: "out_of_appetite",
    intake: clone(careHero.intake),
    documents: [...clone(careHero.documents), clone(careHero.transcript!)],
    gold: {
      requiredFields: {
        business_name: careHero.intake.business_name,
        "care_exposure.participant_count": 63
      },
      missingItems: ["care_exposure.staff_screening", "loss_history.incident_detail_review"],
      topMarkets: ["carebridge_specialty", "mainstreet_package_es"],
      packetChecklist: careHero.gold.packet_checklist
    }
  }
];
