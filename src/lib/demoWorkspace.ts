import type { WsData } from "@/components/Workspace";

const t = (minsAgo: number) => new Date(Date.now() - minsAgo * 6e4).toISOString();
export const DEMO_WORKSPACE: WsData = {
  viewerRole: "client",
  request: { id: "demo", ref: "ERI-7K2QX", title: "Chapter Four: SPSS analysis of ICT and secretarial efficiency", brief: "", service: "DATA_ANALYSIS", field: "Business Education", level: "BSc", status: "IN_PROGRESS", urgency: "EXPRESS", deadline: new Date(Date.now() + 41 * 36e5).toISOString(), quoteNgn: 57500 },
  expert: { title: "Dr.", displayName: "A", tier: "DOCTOR" },
  milestones: [
    { id: "m1", order: 1, title: "Kick-off & outline approved", amountNgn: 23000, status: "RELEASED" },
    { id: "m2", order: 2, title: "Main draft delivered", amountNgn: 23000, status: "SUBMITTED" },
    { id: "m3", order: 3, title: "Final corrections & sign-off", amountNgn: 11500, status: "PENDING" },
  ],
  files: [
    { id: "f1", name: "questionnaire_responses.sav", kind: "upload", sizeBytes: 148_000 },
    { id: "f2", name: "Chapter4_draft_v1.docx", kind: "delivery", sizeBytes: 412_000 },
  ],
  events: [
    { id: "e1", kind: "REQUEST_CREATED", note: null, createdAt: t(1900) },
    { id: "e2", kind: "PAYMENT_RECEIVED", note: null, createdAt: t(1850) },
    { id: "e3", kind: "STAGE_APPROVED", note: null, createdAt: t(900) },
    { id: "e4", kind: "STAGE_DELIVERED", note: null, createdAt: t(25) },
  ],
};
export const DEMO_MESSAGES = [
  { id: "1", isBot: true, senderId: null, body: "Welcome to your Elite workspace. Dr. A from the Elite Research Team is assigned to your project. Funds are held in escrow until you approve each stage.", createdAt: t(1900) },
  { id: "2", isBot: false, senderId: "x", senderName: "Dr. A · Elite Team", body: "Good evening! I've gone through your questionnaire. 180 responses is a solid sample. I'll run descriptives first, then the multiple regression for your three hypotheses.", createdAt: t(1840) },
  { id: "3", isBot: false, senderId: "client", body: "Thank you ma. My supervisor also wants a reliability test included.", createdAt: t(1830) },
  { id: "4", isBot: false, senderId: "x", senderName: "Dr. A · Elite Team", body: "Noted. I'll add Cronbach's alpha for each construct in Table 4.1.", createdAt: t(1825) },
  { id: "5", isBot: true, senderId: null, body: "Stage 2 delivered: “Main draft delivered”. Review it and approve, or ask for changes.", createdAt: t(25) },
  { id: "6", isBot: false, senderId: "x", senderName: "Dr. A · Elite Team", body: "The draft is uploaded. All three hypotheses are tested, and H2 is significant at p < .01. I've also written plain-English notes under each table for your defence.", createdAt: t(24) },
];
