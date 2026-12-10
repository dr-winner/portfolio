export type EvidenceReceipt = {
  label: string;
  scope: string;
  documented: string;
  limitations: string;
  artifacts: { url: string; label: string }[];
  note?: { heading: string; text: string };
};

const receipts: Record<string, EvidenceReceipt> = {
  "llm-agent-security-lab": {
    label: "Self-built lab",
    scope: "Author and security engineer. Deterministic TypeScript lab with synthetic tenants, tickets and invoices.",
    documented: "Five regression scenarios and positive authorization checks are documented in the standalone lab. The inspector and test suite use the same engine.",
    limitations: "No live model calls. This does not predict the behavior of a live model or validate a production deployment. This receipt does not attest to any particular CI run.",
    artifacts: [
      { url: "https://github.com/dr-winner/llm-agent-security-lab", label: "Lab repository" },
      { url: "https://github.com/dr-winner/llm-agent-security-lab/actions", label: "Lab workflow history" },
    ],
  },
  "healthcare-portal-pentest-lab": {
    label: "Authorised NetworkWalks training lab",
    scope: "Tester and report author. Assessed a simulated NetworkWalks hospital portal within the training exercise.",
    documented: "The case study summarises six findings and the severity ratings recorded in the training report.",
    limitations: "No production system or patient data was involved. Recommendations were provided; code fixes were not shipped or retested.",
    artifacts: [{ url: "#recommendations", label: "Read the remediation recommendations" }],
  },
  "aws-threat-detection-as-code": {
    label: "Self-built AWS lab",
    scope: "Author. Built and tested in a personal AWS account.",
    documented: "Six Terraform-defined detections, plus configuration validation and scanning in CI.",
    limitations: "A configuration scan isn't evidence of alert delivery. The example below is illustrative, not an observed event or alert.",
    artifacts: [{ url: "https://github.com/dr-winner/aws-threat-detection-lab", label: "Inspect the detection definitions" }],
    note: {
      heading: "Synthetic event-to-alert example",
      text: "CloudTrail records a root sign-in → EventBridge routes the match → the alert says “Root account sign-in observed.”",
    },
  },
  ghostpass: {
    label: "Design only",
    scope: "Author. Threat modeled a private API subscription protocol design, not a deployed system.",
    documented: "The public model identifies timing correlation, replay and metadata exposure as risks.",
    limitations: "Observers with timestamps from both sides may still correlate low-volume activity without a shared identifier. The mitigation below is recommended, not verified.",
    artifacts: [{ url: "https://github.com/dr-winner/Ghostpass", label: "Inspect the project repository" }],
    note: {
      heading: "Recommended mitigation, not verified",
      text: "Separate payment and API logs, avoid carrying a shared identifier between them, and limit how long each service retains metadata.",
    },
  },
};

export function getEvidenceReceipt(slug: string): EvidenceReceipt | undefined {
  return Object.hasOwn(receipts, slug) ? receipts[slug] : undefined;
}
