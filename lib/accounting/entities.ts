import { AccountingEntity, EntityId } from "@/lib/types/accounting";

export const ENTITY_PROFILES: Record<EntityId, AccountingEntity> = {
  legacy_wealth: {
    id: "legacy_wealth",
    name: "Sukhpreet Kaur Legacy Wealth Limited",
    legalName: "SUKHPREET KAUR LEGACY WEALTH LIMITED",
    companyNumber: "15984210",
    entityType: "spv_property",
    tagline: "SPV Property Investment & Section 24 Asset Holding Vehicle",
    vatRegistered: false,
    currency: "GBP",
    financialYearEndMonth: 3,
    incorporationDate: "2024-09-24",
    registeredOffice: "Berkshire, United Kingdom",
    primaryDirector: "Sukhpreet Kaur",
  },
  mercian_automation: {
    id: "mercian_automation",
    name: "Mercian Wealth Automation",
    legalName: "MERCIAN WEALTH AUTOMATION",
    companyNumber: "SOLE-TRADER",
    entityType: "trading_agency",
    tagline: "Autonomous Workflow Engineering & AI Systems Infrastructure",
    vatRegistered: false,
    vatScheme: "exempt",
    currency: "GBP",
    financialYearEndMonth: 4,
    incorporationDate: "2024-04-06",
    registeredOffice: "Berkshire, United Kingdom",
    primaryDirector: "Gurtej Deep",
  },
};
