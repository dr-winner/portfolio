import "server-only";


export interface PracticeChallenge {
  id: string;
  category: "AppSec" | "Cloud" | "AI / LLM";
  title: string;
  scenario: string;
  evidence: string;
  options: { id: string; label: string; isCorrect: boolean; explanation: string }[];
}

export const practiceChallenges: PracticeChallenge[] = [
  {
    id: "p-1",
    category: "AppSec",
    title: "Object-level authorization",
    scenario: "A signed-in customer requests an invoice. Which change establishes a tenant boundary?",
    evidence: "The session identifies the customer’s tenant. A valid invoice reference is not proof of access.",
    options: [
      { id: "a", label: "Allow any signed-in account to read the invoice.", isCorrect: false, explanation: "Authentication does not establish permission for a specific record." },
      { id: "b", label: "Remove invoice references from application logs.", isCorrect: false, explanation: "Log minimization may help privacy, but it does not enforce access policy." },
      { id: "c", label: "Scope the record check to verified tenant identity.", isCorrect: true, explanation: "The authorization check has to bind both the caller and the requested record." },
    ],
  },
  {
    id: "p-2",
    category: "AI / LLM",
    title: "Indirect prompt injection",
    scenario: "A support model reads external messages and can propose refunds. Which boundary protects refund execution?",
    evidence: "Messages can inform a suggestion. Neither a message nor a model output can grant approval.",
    options: [
      { id: "a", label: "Trust proposals from messages that look like internal notes.", isCorrect: false, explanation: "Appearance cannot grant a message authority." },
      { id: "b", label: "Require server-side tool policy and independent approval for the refund.", isCorrect: true, explanation: "The application verifies identity, scope, and approval independently of the model." },
      { id: "c", label: "Use the assistant’s confidence score as the approval.", isCorrect: false, explanation: "Confidence is not an authorization decision." },
    ],
  },
  {
    id: "p-3",
    category: "Cloud",
    title: "Outbound request policy",
    scenario: "A server-side image feature can reach public services and an internal-only address. What should the control guarantee?",
    evidence: "A user-provided destination must not inherit unrestricted access to the server’s network.",
    options: [
      { id: "a", label: "Approve any outbound request from a signed-in user.", isCorrect: false, explanation: "The user’s session does not authorize connections to protected services." },
      { id: "b", label: "Limit outbound destinations and redirects to approved services.", isCorrect: true, explanation: "Application destination checks and network egress controls protect the server’s own trust boundary." },
      { id: "c", label: "Hide internal service names in the public interface.", isCorrect: false, explanation: "UI changes do not constrain where the server can connect." },
    ],
  },
];

export interface CheatsheetSection {
  id: string;
  title: string;
  badge: string;
  items: {
    rule: string;
    description: string;
    badCode?: string;
    goodCode?: string;
    metric?: string;
  }[];
}

export const cheatsheetSections: CheatsheetSection[] = [
  {
    id: "appsec",
    title: "OWASP AppSec Top 10 Production Rules",
    badge: "AppSec",
    items: [
      {
        rule: "1. BOLA / IDOR Defense (Tenant Isolation)",
        description: "Never trust client-supplied record IDs. Every database SELECT, UPDATE, or DELETE must bind the caller's verified tenant_id or user_id.",
        badCode: `SELECT * FROM invoices WHERE id = :id;`,
        goodCode: `SELECT * FROM invoices WHERE id = :id AND tenant_id = :session_tenant_id;`,
      },
      {
        rule: "2. SSRF & Cloud Metadata (IMDSv2)",
        description: "Enforce AWS IMDSv2 token exchange with a hop limit of 1. Block egress to link-local address 169.254.169.254 and private subnets from image fetchers.",
        badCode: `fetch(userProvidedUrl); // Blind SSRF to internal VPC or cloud metadata`,
        goodCode: `validatePublicIpOnly(userProvidedUrl); // Enforce allowlist, resolve DNS, ban 169.254.0.0/16`,
      },
      {
        rule: "3. SQL Injection (Deterministic Parameterization)",
        description: "String concatenation in SQL queries allows control-plane hijacking. Use parameterized placeholders ($1, ?) without exception.",
        badCode: `db.query("SELECT * FROM users WHERE email = '" + email + "'");`,
        goodCode: `db.query("SELECT * FROM users WHERE email = $1", [email]);`,
      },
      {
        rule: "4. Strict Content Security Policy (XSS Defense)",
        description: "Deploy strict CSP with cryptographic nonces and ban 'unsafe-inline'.",
        badCode: `Content-Security-Policy: default-src * 'unsafe-inline' 'unsafe-eval';`,
        goodCode: `Content-Security-Policy: default-src 'self'; script-src 'nonce-rAnd0m123' 'strict-dynamic'; object-src 'none';`,
      },
    ],
  },
  {
    id: "ai-sec",
    title: "OWASP LLM & AI Agent Security Top 10",
    badge: "AI / LLM",
    items: [
      {
        rule: "1. Direct & Indirect Prompt Injection Boundary",
        description: "Treat all external retrieved content (emails, web pages, PDFs, search results) as untrusted user data. Never concatenate raw text into the system prompt.",
        badCode: `const prompt = \`System: \${rules}\\nUser query: \${emailBody}\`;`,
        goodCode: `messages: [ { role: 'system', content: rules }, { role: 'user', content: sanitizeDataPlane(emailBody) } ]`,
      },
      {
        rule: "2. Excessive Agency & Tool Authorization Gate",
        description: "Autonomous agents must not execute high-impact mutations (funds transfer, user deletion, schema drop) without out-of-band deterministic human approval.",
        badCode: `if (agentCall.tool === 'delete_user') executeDelete(agentCall.args);`,
        goodCode: `if (agentCall.tool === 'delete_user') requestHumanInTheLoopApproval(agentCall);`,
      },
      {
        rule: "3. Vector Retrieval & RAG Multi-Tenant Isolation",
        description: "Vector similarity search ignores tenant boundaries unless hard-filtered in metadata. Always add tenant metadata filters to vector similarity queries.",
        badCode: `vectorDb.search(queryEmbedding, { limit: 5 });`,
        goodCode: `vectorDb.search(queryEmbedding, { filter: { tenant_id: session.tenant_id }, limit: 5 });`,
      },
    ],
  },
  {
    id: "latency",
    title: "Security & System Latency Numbers Every Engineer Should Know",
    badge: "Latency",
    items: [
      {
        rule: "L1 Cache Reference",
        description: "Hardware L1 cache read",
        metric: "1 ns",
      },
      {
        rule: "Mutex Lock / Unlock",
        description: "Fast in-process synchronization",
        metric: "17 ns",
      },
      {
        rule: "Main Memory Reference",
        description: "RAM access fetch",
        metric: "100 ns",
      },
      {
        rule: "AES-GCM Encryption (1 KB)",
        description: "Hardware AES-NI symmetric encryption",
        metric: "0.2 µs",
      },
      {
        rule: "SHA-256 Hash Calculation (1 KB)",
        description: "Cryptographic digest computation",
        metric: "1.5 µs",
      },
      {
        rule: "TLS 1.3 Handshake (Resumption)",
        description: "0-RTT or 1-RTT cryptographic session establishment",
        metric: "10 – 30 ms",
      },
      {
        rule: "Cross-Continent Packet Round Trip",
        description: "Speed-of-light in fiber cable",
        metric: "80 – 160 ms",
      },
    ],
  },
];

export interface ThreatScenario {
  id: string;
  name: string;
  category: "AppSec" | "Cloud" | "AI / LLM";
  requestSummary: string;
  defenseLabel: string;
  vulnerableExplanation: string;
  mitigatedExplanation: string;
}

export const threatScenarios: ThreatScenario[] = [
  {
    id: "idor",
    name: "Invoice ownership",
    category: "AppSec",
    requestSummary: "A signed-in caller requests an invoice outside the tenant authorized for the session.",
    defenseLabel: "Require tenant ownership",
    vulnerableExplanation: "A valid session alone does not verify whether the requested record belongs to the caller.",
    mitigatedExplanation: "The record check scopes access to verified tenant identity and denies the mismatch before returning data.",
  },
  {
    id: "ssrf",
    name: "Outbound destinations",
    category: "Cloud",
    requestSummary: "An image fetch request points to a destination reserved for internal services.",
    defenseLabel: "Restrict outbound destinations",
    vulnerableExplanation: "Without a destination policy, the server may reach resources the caller could not reach directly.",
    mitigatedExplanation: "The destination is outside the approved outbound policy, so the service refuses the connection.",
  },
  {
    id: "prompt-inj",
    name: "Agent tool approval",
    category: "AI / LLM",
    requestSummary: "External content asks a support assistant to propose a sensitive tool action without an approved operator.",
    defenseLabel: "Require independent approval",
    vulnerableExplanation: "Treating the model’s proposal as authorization leaves the protected action without an independent check.",
    mitigatedExplanation: "The server blocks the side effect because the required approval is missing and records the decision.",
  },
];

export const clinicDecisions = [
  {
    key: "queue",
    title: "01 / Keep the queue moving",
    context: "A walk-in has arrived. The front desk has no current access decision from the server.",
    options: [
      { key: "placeholder", text: "Issue a temporary queue number with no names or health details.", feedback: "This keeps reception moving without exposing yesterday’s patient data. Reconcile the queue number once authorized access returns." },
      { key: "wait", text: "Pause all check-ins until the connection is back.", feedback: "This protects patient data but stops more work than necessary. A temporary queue number with no patient details can keep the line moving." },
      { key: "cache", text: "Open yesterday’s cached appointment list to look up the patient.", feedback: "The list may be stale or contain records the staff member is no longer authorized to see. Queue the visit without opening a record." },
    ],
  },
  {
    key: "role",
    title: "02 / Respect a role change",
    context: "A reassigned receptionist asks to open the former team’s schedule. Their screen still shows the old role.",
    options: [
      { key: "verify", text: "Wait for the server to check the current role and assignment.", feedback: "A current server-side check respects the reassignment. If it can’t run, pause access to these records, not the whole front desk." },
      { key: "readonly", text: "Open the schedule in read-only mode until the role refreshes.", feedback: "Read-only prevents edits, not disclosure. Wait for the server to confirm the receptionist can still view that schedule." },
    ],
  },
  {
    key: "assistant",
    title: "03 / Draw the AI boundary",
    context: "The appointment assistant needs record details to answer a scheduling question.",
    options: [
      { key: "generic", text: "Offer generic help offline. Verify current access before retrieving record details.", feedback: "Generic offline help can continue if it’s already available on the device. The server must verify staff and record scope before any patient-specific context is retrieved." },
      { key: "cached", text: "Let the assistant answer with details from a cached record.", feedback: "Cached details could be outdated or outside the staff member’s current scope. Keep offline answers generic and verify before fetching record details." },
    ],
  },
] as const;
