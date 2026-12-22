import type { AgencyFilter, Conversation, QuickAgency } from "@/types/chat";

// Set this to your FastAPI / Next.js API route (e.g., "http://localhost:8000/ask")
export const CHAT_API_ENDPOINT = "/api/chat";

export const AGENCY_FILTERS: AgencyFilter[] = [
  "ALL",
  "NRB",
  "KRA",
  "DIS",
  "NTSA",
  "SHA",
  "BRS",
];

// Official Kenya Government Services (current as of 2026)
export const AGENCIES: QuickAgency[] = [
  {
    id: "ecitizen-id",
    code: "NRB",
    name: "National ID & Maisha Namba",
    description: "First-time ID, replacements, and birth/death certificates",
    portal: "ecitizen.go.ke",
    prompt: "How do I apply for or replace a National ID (Maisha Card) in Kenya?",
  },
  {
    id: "kra",
    code: "KRA",
    name: "Taxes & Compliance (iTax)",
    description: "KRA PIN, filing returns, eTIMS, and Tax Compliance Certificate",
    portal: "itax.kra.go.ke",
    prompt: "What are the requirements to get a KRA Tax Compliance Certificate (TCC)?",
  },
  {
    id: "immigration",
    code: "DIS",
    name: "Passports & Immigration",
    description: "Passport applications, biometric booking, and status tracking",
    portal: "dis.ecitizen.go.ke",
    prompt: "What documents and steps are required to apply for a Kenyan passport on eCitizen?",
  },
  {
    id: "ntsa",
    code: "NTSA",
    name: "Driving & Vehicle Services",
    description: "Smart DL renewal, vehicle logbook transfer, and inspection",
    portal: "serviceportal.ntsa.go.ke",
    prompt: "How do I complete a motor vehicle logbook transfer on NTSA via eCitizen?",
  },
  {
    id: "sha",
    code: "SHA",
    name: "Social Health Authority",
    description: "SHA registration, contributions, and dependant updates",
    portal: "sha.go.ke",
    prompt: "How do I register for SHA and add my dependants?",
  },
  {
    id: "brs",
    code: "BRS",
    name: "Business Registration",
    description: "Name reservation, company registration (Cap 486), and CR12",
    portal: "ecitizen.go.ke",
    prompt: "How do I reserve a business name and register a company through BRS?",
  },
];

// export const INITIAL_CONVERSATIONS: Conversation[] = [
//   {
//     id: "conv-1",
//     title: "KRA Tax Compliance Certificate",
//     agency: "KRA",
//     updatedAt: "Today",
//     messages: [],
//   },
//   {
//     id: "conv-2",
//     title: "Vehicle Logbook Transfer Steps",
//     agency: "NTSA",
//     updatedAt: "Yesterday",
//     messages: [],
//   },
//   {
//     id: "conv-3",
//     title: "Huduma Centre Passport Biometrics",
//     agency: "DIS",
//     updatedAt: "Dec 19",
//     messages: [],
//   },
// ];

export const OFFICIAL_PAYBILLS = [
  { label: "eCitizen Services", value: "222222" },
  { label: "Huduma Kenya Fees", value: "191919" },
  { label: "SHA Contributions", value: "200222" },
] as const;

export const HUDUMA_SUPPORT_PHONE = "0709 946 000";
export const ECITIZEN_PORTAL_URL = "https://ecitizen.go.ke";
