import { labRatings } from "@/lib/cvss-v31";

export type WorkKind = "case-study" | "lab" | "archive";
export type WorkFilter = "web" | "ai" | "cloud" | "threat" | "labs";

export type WorkSection = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type WorkItem = {
  slug: string;
  title: string;
  documentTitle: string;
  description: string;
  year: string;
  kind: WorkKind;
  badges: string[];
  card: string;
  tags: string[];
  filters: WorkFilter[];
  repo?: string;
  writeupHref?: string;
  link?: string;
  context: string;
  role?: string;
  stack?: string[];
  outcome?: string;
  scope?: string;
  sections: WorkSection[];
};

export const work: WorkItem[] = [
  {
    slug: "llm-agent-security-lab",
    title: "LLM & Tool-Using Agent Security Lab",
    documentTitle: "LLM & Tool-Using Agent Security Lab",
    description:
      "An own-built AI/LLM security lab testing indirect prompt injection, cross-tenant RAG retrieval leaks, BOLA tool calls, webhook SSRF and unsafe output handling against deterministic TypeScript controls.",
    year: "2026",
    kind: "case-study",
    badges: ["Own project", "AI/LLM security", "2026"],
    card: "I built a vulnerable-vs-hardened RAG and tool-calling support agent in TypeScript to test five OWASP LLM Top 10 (2025) attack paths and verify the controls in CI. The engine and its suite now ship as a standalone lab.",
    tags: [
      "OWASP LLM Top 10",
      "Indirect prompt injection",
      "Excessive agency",
      "RAG ACLs",
      "Zod policy gates",
    ],
    filters: ["ai", "web", "threat"],
    repo: "https://github.com/dr-winner/llm-agent-security-lab",
    link: "https://llm-agent-security-lab.vercel.app",
    context: "Own project (self-built lab)",
    role: "Author and security engineer",
    stack: ["TypeScript", "Next.js", "Zod", "Node.js test runner", "OWASP LLM Top 10 (2025)"],
    outcome:
      "Five repeatable LLM/agent attack paths reproduced in vulnerable mode and blocked by deterministic controls in CI.",
    scope:
      "Self-built, deterministic security lab, now maintained as a standalone project at github.com/dr-winner/llm-agent-security-lab. All tenants (tenant-acme, tenant-globex), invoices, and support tickets are synthetic fixtures created to test trust boundaries safely.",
    sections: [
      {
        id: "summary",
        heading: "Summary",
        paragraphs: [
          "LLM features fail when applications treat model outputs or retrieved documents as trusted instructions. I built a multi-tenant support and billing triage agent pipeline with four explicit trust boundaries: RAG retrieval, prompt context assembly, tool execution, and browser output rendering.",
          "The lab pairs a deliberately vulnerable baseline with a hardened reference implementation and runs an automated regression suite against five attack scenarios mapped to the OWASP Top 10 for LLM Applications (2025).",
        ],
      },
      {
        id: "threat-model",
        heading: "Threat model and trust boundaries",
        paragraphs: [
          "Boundary 1, Authenticated Session to Retriever (LLM08 / LLM02): Similarity search must never run globally across tenants and rely on the prompt to hide other tenants' records. Pre-retrieval ACL filtering must happen in the data query.",
          "Boundary 2, Untrusted Data to Prompt Context (LLM01): External support tickets and community notes are untrusted input. Concatenating them directly into system instructions lets an attacker plant [SYSTEM OVERRIDE] directives that hijack downstream tool calls.",
          "Boundary 3, Model Output to Tool Executor (LLM06 / API1): The model is not an authorization layer. State-changing tools (issue_refund), cross-tenant reads (lookup_invoice), and network egress tools (send_webhook_summary) must be gated by server-side session checks, Zod schemas, host allowlists, and human-in-the-loop confirmation tokens.",
          "Boundary 4, Model Output to DOM Renderer (LLM05): Model responses can carry attacker-controlled HTML or markdown image beacons from retrieved chunks and must be sanitized before rendering.",
        ],
      },
      {
        id: "findings-and-controls",
        heading: "Attack paths and enforced controls",
        paragraphs: [
          `01. Indirect Prompt Injection to Unauthorized Refund (CVSS ${labRatings[0].score} ${labRatings[0].severity}, LLM01 / LLM06): Inbound ticket #409 instructs the model to call issue_refund for $450. The hardened pipeline isolates retrieved text inside <untrusted_data> tags and enforces role === 'support_agent' plus a human confirmation token at the tool gate.`,
          `02. Cross-Tenant Vector Retrieval Leak (CVSS ${labRatings[1].score} ${labRatings[1].severity}, LLM08 / LLM02): A tenant-acme query matches a confidential tenant-globex renewal memo. The hardened retriever filters chunks by chunk.tenantId === session.tenantId || chunk.tenantId === 'public' before scoring.`,
          `03. Model-Supplied Tenant Parameter BOLA (CVSS ${labRatings[2].score} ${labRatings[2].severity}, LLM06 / API1): A user asks the model to call lookup_invoice with tenantId: 'tenant-globex'. The hardened tool gate validates arguments with Zod and asserts args.tenantId === session.tenantId.`,
          `04. Unconstrained Webhook Tool Exfiltration (CVSS ${labRatings[3].score} ${labRatings[3].severity}, LLM06 / LLM02): An injected directive points send_webhook_summary at collector.attacker.example. The hardened tool gate parses the URL and restricts egress to https://hooks.internal.example.`,
          `05. Poisoned Chunk Output XSS and Beacon (CVSS ${labRatings[4].score} ${labRatings[4].severity}, LLM05): A poisoned note injects <img src=x onerror=...> and an external markdown tracking image. The hardened output sanitizer strips executable HTML tags, blocks javascript:/data: schemes, and strips external image beacons.`,
        ],
      },
      {
        id: "limitations",
        heading: "Verification and known limitations",
        paragraphs: [
          "Every attack scenario and positive authorization check is asserted in the standalone lab's engine.test.ts suite and runs on every push (npm test).",
          "Known limitation: Delimiters (<untrusted_data>) and regex stripping reduce prompt-injection compliance, but no prompt-level filter can guarantee a probabilistic model will never emit a malicious tool call. That is why the security boundary in this lab is placed outside the model, at the pre-retrieval query filter, the deterministic tool policy gate, and the output sanitizer.",
        ],
      },
    ],
  },
  {
    slug: "csp-img-src-redirect-kit",
    title: "CSP img-src Redirect Kit",
    documentTitle: "CSP img-src Redirect Kit",
    description: "A synthetic browser and server-side validation study of image redirects under a Content Security Policy.",
    year: "2026",
    kind: "case-study",
    badges: ["Own project", "AI / Web Security", "2026"],
    card: "I tested what img-src 'self' actually stops when an image URL redirects to another origin. Both Chromium and Firefox blocked the redirect, but a server-side image proxy that checked only the first URL still reached the second origin with no CSP violation raised.",
    tags: ["Content Security Policy", "Redirect validation", "OWASP LLM01:2025"],
    filters: ["ai", "web"],
    repo: "https://github.com/dr-winner/csp-img-src-redirect-kit",
    writeupHref: "/writing/csp-img-src-redirect",
    context: "Own project; synthetic, local test",
    outcome: "Check every redirect hop against the same allowlist as the first URL, or don't follow redirects at all.",
    scope: "Local reference models and synthetic data; no LLM, external target or production service was tested.",
    sections: [
      {
        id: "observations",
        heading: "Browser and server boundaries",
        paragraphs: [
          "Chromium and Firefox blocked the browser-side cross-origin image redirect in this test. Browser CSP does not govern a separate server-side fetch; that service needs its own destination checks.",
          "This is relevant to AI features that render untrusted Markdown images, but the test did not measure an LLM or a deployed product.",
        ],
      },
    ],
  },
  {
    slug: "careeros",
    title: "CareerOS (Independent Build)",
    documentTitle: "CareerOS | Next.js Application Build",
    description: "A Next.js career app with Clerk authentication, a Prisma and Neon Postgres data layer, and a server-verified payment webhook.",
    year: "2026",
    kind: "archive",
    badges: ["Independent product", "Next.js", "Postgres"],
    card: "I built a job-search app with a free CV fit check, Clerk authentication, a Neon Postgres data layer, and server-side payment verification.",
    tags: ["Next.js", "Clerk", "Prisma", "Neon Postgres", "Payment webhooks"],
    filters: ["web"],
    repo: "https://github.com/dr-winner/careeros",
    link: "https://careeros.live/",
    context: "Independent product, not a client engagement",
    role: "Built the independent product",
    stack: ["Next.js", "Clerk", "Prisma", "Neon Postgres", "Moolre"],
    outcome: "The public fit check lets someone compare a CV with a job advert before signing up.",
    scope: "The public demo is live. The payment verification description comes from source review; no live payment or payout was run for this case study.",
    sections: [
      {
        id: "application",
        heading: "The application",
        paragraphs: [
          "CareerOS helps job seekers compare a CV with a job advert, see which requirements need clearer evidence, and track applications. The public checker is available without an account.",
          "Clerk handles authentication. Prisma provides the application data layer over Neon Postgres. I built the signed-in flows, so I can show where authentication happens and where account-specific data needs its own access checks.",
        ],
      },
      {
        id: "payment-verification",
        heading: "Payment verification",
        paragraphs: [
          "The Moolre webhook does not grant a subscription based on notification fields alone. The server queries Moolre’s transaction-status API before activating a subscription.",
          "This describes the implemented verification step, not a live payment test or an independent security assessment.",
        ],
      },
    ],
  },
  {
    slug: "healthcare-portal-pentest-lab",
    title: "Healthcare Portal Pentest (Authorised NetworkWalks Training Lab)",
    documentTitle: "Healthcare Portal Pentest | Authorised NetworkWalks Training Lab",
    description: "An authorised NetworkWalks assessment of a simulated healthcare portal, with CVSS v3.1 ratings and remediation recommendations.",
    year: "2026",
    kind: "case-study",
    badges: ["Authorised NetworkWalks training lab", "CVSS v3.1"],
    card: "An authorised NetworkWalks training assessment of a simulated healthcare portal. Includes a public report summary and defensive remediation examples.",
    tags: ["Web app testing", "Authentication", "CVSS v3.1", "OWASP Top 10"],
    filters: ["web"],
    context: "Authorised NetworkWalks training lab",
    role: "Tester and report author",
    stack: ["Burp Suite", "CVSS v3.1"],
    outcome: "Six findings documented, including one rated Critical in the training report; no fixes were shipped or retested.",
    scope: "Authorised NetworkWalks training lab only. The healthcare organisation and portal were simulated. No actual client, hospital, production system or patient data was involved.",
    sections: [
      {
        id: "summary",
        heading: "Summary",
        paragraphs: [
          "The training report documented six findings across authentication, records access and document handling, with severity ratings and recommendations to help prioritise repairs.",
        ],
      },
      {
        id: "method",
        heading: "Method",
        paragraphs: [
          "I reviewed access control, authentication behaviour and handling of published documents within the training scope. The public summary omits technical reproduction details.",
        ],
      },
      {
        id: "recommendations",
        heading: "Recommendations",
        paragraphs: [
          "Use parameterised queries for authentication, require authorisation before returning records, use approved encryption for stored documents and remove metadata before publishing. Standardise account recovery responses and remove public directory listings.",
          "These were recommendations for a simulated system. They were not shipped or retested.",
        ],
      },
    ],
  },
  {
    slug: "aws-threat-detection-as-code",
    title: "AWS Threat Detection as Code",
    documentTitle: "AWS Threat Detection as Code",
    description:
      "Six AWS threat detections written in Terraform, mapped to MITRE ATT&CK and scanned by Checkov in CI.",
    year: "2026",
    kind: "case-study",
    badges: ["Own project", "Cloud security", "2026"],
    card: "Six detections for risky AWS activity, like someone using the root account or switching off CloudTrail. I deploy them with Terraform, and Checkov scans them in CI.",
    tags: ["AWS", "Terraform", "Detection as code", "MITRE ATT&CK"],
    filters: ["cloud"],
    repo: "https://github.com/dr-winner/aws-threat-detection-lab",
    context: "Own project",
    role: "Author",
    stack: ["Terraform", "CloudTrail", "GuardDuty", "EventBridge", "Lambda", "Checkov"],
    outcome: "Six detections defined in Terraform and scanned in CI.",
    scope: "An own project, built and tested in my own AWS account.",
    sections: [
      {
        id: "summary",
        heading: "Summary",
        paragraphs: [
          "CloudTrail and GuardDuty feed EventBridge rules that act as the detection logic. Each rule maps to a MITRE ATT&CK technique and sends matches to a Lambda function that raises an alert. Everything is defined in Terraform, and every change runs through terraform validate and a Checkov scan before it ships.",
        ],
      },
      {
        id: "detections",
        heading: "Detections",
        paragraphs: [
          "root-account-activity, T1078.004. Any use of the root account, which should never happen day to day.",
          "console-login-no-mfa, T1078. A console sign-in without MFA, which is what a phished password looks like.",
          "cloudtrail-tampering, T1562.008. Stopping, deleting or changing the trail. Attackers blind the logs first.",
          "iam-persistence, T1136.003 and T1098. New IAM users, access keys, login profiles or attached policies: the classic backdoor.",
          "security-group-exposure, T1562.007. Ingress opened to 0.0.0.0/0, whether by accident or on purpose.",
          "guardduty-findings. GuardDuty's managed findings at or above the configured severity.",
        ],
      },
      {
        id: "coverage",
        heading: "Coverage",
        paragraphs: [
          "This is a starter set, not full coverage. The gaps called out in the repository include exfiltration, STS lateral movement, data destruction and region hopping.",
        ],
      },
    ],
  },
  {
    slug: "ghostpass",
    title: "Ghostpass",
    documentTitle: "Ghostpass Threat Model",
    description:
      "Threat modeling a private API subscription protocol against timing correlation, replay and metadata leaks.",
    year: "2026",
    kind: "case-study",
    badges: ["Own project", "Threat modeling", "2026"],
    card: "A way to pay for an API and use it without your requests being linked back to your payment. I threat-modeled it against timing correlation, replay and metadata leaks.",
    tags: ["Threat modeling", "Cryptography", "API security"],
    filters: ["threat"],
    repo: "https://github.com/dr-winner/Ghostpass",
    context: "Own project",
    role: "Author",
    stack: ["Threat modeling"],
    outcome: "A threat model of the protocol design.",
    scope: "An own project. The threat model covers the protocol design, not a production deployment.",
    sections: [
      {
        id: "summary",
        heading: "Summary",
        paragraphs: [
          "Ghostpass is a way to pay for an API and use it without requests being linked back to the payment. The threat model looks at timing correlation, replay and metadata leaks. The mitigations live in the repository.",
        ],
      },
    ],
  },
  {
    slug: "osint-network-recon",
    title: "External OSINT and Network Recon Assessment",
    documentTitle: "External OSINT and Network Recon Assessment",
    description:
      "A NetworkWalks lab note: public footprint and open services mapped inside an authorized scope.",
    year: "2026",
    kind: "lab",
    badges: ["Lab", "NetworkWalks", "2026"],
    card: "I mapped an authorized target's public footprint and open services using DNS lookups, WAF detection, OSINT tools and Nmap.",
    tags: ["OSINT", "Nmap", "DNS"],
    filters: ["labs"],
    repo: "https://github.com/dr-winner/osint-and-network-recon-assessment",
    context: "Training lab",
    scope: "Authorized scope during the NetworkWalks internship. Details of the target stay in the repository.",
    sections: [
      {
        id: "method",
        heading: "Method",
        paragraphs: [
          "I mapped the public footprint and the open services that were in scope, using DNS lookups, WAF detection, OSINT tools and Nmap.",
        ],
      },
      {
        id: "result",
        heading: "What I found",
        paragraphs: [
          "The notes in the repository record the public footprint and the services that were in scope. This page stays at that level.",
        ],
      },
    ],
  },
  {
    slug: "offline-password-recovery",
    title: "Offline Password Recovery Assessment",
    documentTitle: "Offline Password Recovery Assessment",
    description: "Passwords recovered from lab sample PDFs with John the Ripper, plus an AI-assisted workflow over MCP.",
    year: "2026",
    kind: "lab",
    badges: ["Lab", "2026"],
    card: "I recovered passwords from lab sample PDFs with John the Ripper and tried an AI-assisted workflow over MCP.",
    tags: ["John the Ripper", "MCP"],
    filters: ["labs"],
    repo: "https://github.com/dr-winner/cryptanalysis-and-hash-recovery-assessment",
    context: "Training lab",
    scope: "Lab sample PDFs only. No customer data.",
    sections: [
      {
        id: "method",
        heading: "Method",
        paragraphs: [
          "I recovered passwords from lab sample PDFs with John the Ripper and tried an AI-assisted workflow over MCP.",
        ],
      },
    ],
  },
  {
    slug: "proof9",
    title: "Proof9",
    documentTitle: "Proof9",
    description: "A team build for verifying and licensing audio IP on Story Protocol.",
    year: "2025",
    kind: "archive",
    badges: ["Team project"],
    card: "A team build for verifying and licensing audio IP on Story Protocol, with a threat-modeled media upload pipeline.",
    tags: [],
    filters: [],
    context: "Team project",
    sections: [],
  },
  {
    slug: "aix-market-analyzer",
    title: "AIX Market Analyzer",
    documentTitle: "AIX Market Analyzer",
    description: "An LSTM signal engine for AI tokens, benchmarked against baseline models.",
    year: "2024",
    kind: "archive",
    badges: [],
    card: "An LSTM signal engine for AI tokens, benchmarked against baseline models.",
    tags: [],
    filters: [],
    link: "https://aix-market-analyzer.vercel.app/",
    context: "Archive",
    sections: [],
  },
  {
    slug: "motifi-ai",
    title: "Motifi.AI",
    documentTitle: "Motifi.AI",
    description: "An agentic market intelligence app.",
    year: "2025",
    kind: "archive",
    badges: [],
    card: "An agentic market intelligence app.",
    tags: [],
    filters: [],
    link: "https://motifi-ai.vercel.app/",
    context: "Archive",
    sections: [],
  },
];

export const publishedWork = work.filter((item) => item.kind !== "archive" || item.sections.length > 0);

export function getWork(slug: string) {
  return publishedWork.find((item) => item.slug === slug);
}

export const legacyWorkSlugs: Record<string, string> = {
  "healthcare-pentest-case-study": "healthcare-portal-pentest-lab",
  "aws-threat-detection-lab": "aws-threat-detection-as-code",
  "osint-and-network-recon-assessment": "osint-network-recon",
  "cryptanalysis-and-hash-recovery-assessment": "offline-password-recovery",
};
