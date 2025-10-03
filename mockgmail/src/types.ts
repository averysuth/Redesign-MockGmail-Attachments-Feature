export type Attachment = {
  id: string;
  name: string;
  type: string;     // e.g., "pdf", "jpeg", "tsx"
  sizeKB: number;
  sender: string;
  recipient?: string;
  dateISO: string;  // e.g., "2025-09-14"
  conversationSubject: string;
  emailLink: string; // link back to original email (mock)
};
