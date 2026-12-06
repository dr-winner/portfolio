import { labRatings } from "./cvss-v31.ts";

/** Display rows for the command palette. The lab engine lives in its own
 * repository now, so a test locks the shape and scores of these rows. */

export const paletteFindings = [
  {
    index: "01",
    cvss: labRatings[0].score,
    severity: labRatings[0].severity,
    title: "Indirect Prompt Injection → Unauthorized Refund Tool Call",
    href: "/work/llm-agent-security-lab",
  },
  {
    index: "02",
    cvss: labRatings[1].score,
    severity: labRatings[1].severity,
    title: "Cross-Tenant Vector Retrieval → Confidential Memo Disclosure",
    href: "/work/llm-agent-security-lab",
  },
  {
    index: "03",
    cvss: labRatings[2].score,
    severity: labRatings[2].severity,
    title: "Model-Supplied Tenant Parameter → Cross-Tenant Invoice Read (BOLA)",
    href: "/work/llm-agent-security-lab",
  },
  {
    index: "04",
    cvss: labRatings[3].score,
    severity: labRatings[3].severity,
    title: "Unconstrained Webhook Tool → Context Exfiltration to Attacker Host",
    href: "/work/llm-agent-security-lab",
  },
  {
    index: "05",
    cvss: labRatings[4].score,
    severity: labRatings[4].severity,
    title: "Poisoned Chunk Output → DOM XSS & Markdown Tracking Beacon",
    href: "/work/llm-agent-security-lab",
  },
] as const;

export const sqliFinding = {
  title: "SQL injection login bypass",
  cvss: "7.5",
  severity: "High",
  href: "/work/healthcare-portal-pentest-lab",
} as const;
