// import type { SourceCitation } from "@/types/chat";

// export interface DemoRagResult {
//   content: string;
//   sources: SourceCitation[];
// }

// /**
//  * Local fallback matcher used only when CHAT_API_ENDPOINT is unreachable.
//  * Remove or bypass once the live Python RAG backend is connected.
//  */
// export function getDemoRagResponse(question: string): DemoRagResult {
//   const q = question.toLowerCase();

//   if (q.includes("kra") || q.includes("tcc") || q.includes("tax")) {
//     return {
//       content:
//         "To obtain a Tax Compliance Certificate (TCC) from the Kenya Revenue Authority (KRA):\n\n" +
//         "1. Ensure all your tax returns are filed on time.\n" +
//         "2. Clear all outstanding taxes (or have an approved payment plan).\n" +
//         "3. If you operate a business, ensure you are registered on eTIMS.\n" +
//         "4. Log in to iTax (itax.kra.go.ke), open the Certificates menu, and select Apply for Tax Compliance Certificate.\n\n" +
//         "When compliant, the certificate downloads immediately at no fee and remains valid for 12 months.\n\n" +
//         "Sources used: kra_itax_guide.txt",
//       sources: [
//         { filename: "kra_itax_guide.txt", chunk: 2, distance: 0.2412, url: "https://itax.kra.go.ke" },
//         { filename: "ecitizen_overview.txt", chunk: 4, distance: 0.4831, url: "https://accounts.ecitizen.go.ke" },
//       ],
//     };
//   }

//   if (q.includes("ntsa") || q.includes("logbook") || q.includes("transfer") || q.includes("vehicle")) {
//     return {
//       content:
//         "Motor vehicle transfers are completed online through the NTSA portal on eCitizen (serviceportal.ntsa.go.ke):\n\n" +
//         "1. The seller initiates the ownership transfer from their eCitizen account.\n" +
//         "2. The buyer has 14 days to log in and accept the transfer on their account.\n" +
//         "3. Required uploads include the scanned logbook, a valid insurance certificate, and an inspection report (for vehicles over four years old).\n" +
//         "4. Once approved, NTSA issues the new registration certificate online for collection or postal delivery.\n\n" +
//         "Sources used: ntsa_vehicle_services.txt",
//       sources: [
//         { filename: "ntsa_vehicle_services.txt", chunk: 1, distance: 0.2194, url: "https://serviceportal.ntsa.go.ke" },
//       ],
//     };
//   }

//   if (q.includes("id") || q.includes("maisha") || q.includes("passport") || q.includes("huduma")) {
//     return {
//       content:
//         "For National ID (Maisha Namba / Maisha Card) and Passport services:\n\n" +
//         "• National ID: Apply via eCitizen (ecitizen.go.ke) or visit a Huduma Centre / National Registration Bureau office. Bring your birth certificate and required parent/citizenship supporting documents for biometric capture.\n" +
//         "• Passport: Submit the online application on dis.ecitizen.go.ke, pay the applicable fee via M-PESA Paybill 222222, then attend your booked biometric appointment with your National ID.\n" +
//         "• Huduma Centre Contact: 0709 946 000 or info@hudumakenya.go.ke (Huduma M-PESA Paybill 191919 applies only to Huduma's own fees).\n\n" +
//         "Note: Always verify current booklet availability, statutory fees, and waiver dates on the live eCitizen portal before paying.\n\n" +
//         "Sources used: nrb_maisha_card.txt, immigration_passports.txt, huduma_directory.txt",
//       sources: [
//         { filename: "nrb_maisha_card.txt", chunk: 0, distance: 0.2785, url: "https://www.ecitizen.go.ke" },
//         { filename: "immigration_passports.txt", chunk: 1, distance: 0.3122, url: "https://dis.ecitizen.go.ke" },
//         { filename: "huduma_directory.txt", chunk: 3, distance: 0.4109, url: "https://www.hudumakenya.go.ke" },
//       ],
//     };
//   }

//   if (q.includes("sha") || q.includes("health") || q.includes("nssf")) {
//     return {
//       content:
//         "Social Health Authority (SHA) registration is free and available through three official channels:\n\n" +
//         "• USSD: Dial *147# from any phone and follow the prompts using your National ID number.\n" +
//         "• Online: Register at sha.go.ke or afyayangu.go.ke (non-salaried members complete means testing there).\n" +
//         "• In person: Visit a Huduma Centre or SHA office with your National ID and dependants' details.\n\n" +
//         "SHA contributions are paid via M-PESA Paybill 200222 using your ID number as the account number. For NSSF statements, membership registration, and benefit claims, visit a Huduma Centre or NSSF digital channels.\n\n" +
//         "Sources used: sha_registration.txt, huduma_directory.txt",
//       sources: [
//         { filename: "sha_registration.txt", chunk: 0, distance: 0.2304, url: "https://sha.go.ke" },
//         { filename: "huduma_directory.txt", chunk: 5, distance: 0.3391, url: "https://www.hudumakenya.go.ke" },
//       ],
//     };
//   }

//   if (q.includes("business") || q.includes("brs") || q.includes("company") || q.includes("cr12")) {
//     return {
//       content:
//         "Business Registration Service (BRS) workflows run online through eCitizen:\n\n" +
//         "• Business name reservation typically takes around 48 hours.\n" +
//         "• Company registration (Cap 486) requires director details, share structure, and a registered office address.\n" +
//         "• CR12 extracts and official certificates can be requested and downloaded through the portal.\n\n" +
//         "Confirm the exact checkout registration fee directly on eCitizen before submitting.\n\n" +
//         "Sources used: brs_business_guide.txt",
//       sources: [
//         { filename: "brs_business_guide.txt", chunk: 0, distance: 0.2647, url: "https://accounts.ecitizen.go.ke/en/agencies" },
//       ],
//     };
//   }

//   return {
//     content:
//       "I don't have enough information in the provided demo documents for that query yet.\n\n" +
//       'Connect this UI to your Python RAG backend (FastAPI / Flask / Next.js Route Handler) at CHAT_API_ENDPOINT = "/api/chat" so responses come directly from your ChromaDB knowledge_base/ collection.',
//     sources: [],
//   };
// }
