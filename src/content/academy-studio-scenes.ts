type Scene = {
  title: string;
  summary: string;
  nodes: [string, string, string];
  steps: [string, string, string, string, string];
};

export const studioScenes: Record<string, Scene> = {
  "lesson-1-1": {
    title: "Requests & trust boundaries",
    summary: "Follow a request from ingress to the service that must authorize it.",
    nodes: ["Incoming request", "Service identity", "Protected operation"],
    steps: [
      "An incoming request is untrusted until the receiving system establishes its identity and context.",
      "Encrypted transport protects the connection. Traffic inspection and identity checks answer different security questions.",
      "A service that trusts network location alone has no reliable basis for an authorization decision.",
      "Require an authenticated service identity, then authorize the requested operation independently.",
      "Record an allowed request and a rejected request in the assessment. Both outcomes should match policy.",
    ],
  },
  "lesson-1-2": {
    title: "Authentication, tokens & sessions",
    summary: "Distinguish a received identity claim from a verified session.",
    nodes: ["Identity claim", "Token verifier", "Authorized session"],
    steps: [
      "A token carries claims. The receiving service has to establish whether those claims are trustworthy.",
      "Treat integrity failures as invalid credentials. Do not grant a session from unverified claims.",
      "If verification is optional, the application may confuse an asserted identity with an authenticated one.",
      "Require approved algorithms and trusted keys. Verify the intended issuer, audience, and expiration.",
      "Review successful sign-in, rejected invalid tokens, and expiration behavior against the policy.",
    ],
  },
  "lesson-1-3": {
    title: "The injection boundary",
    summary: "Keep untrusted values separate from interpreter instructions.",
    nodes: ["Untrusted value", "Data boundary", "Interpreter"],
    steps: [
      "User-provided values are data, not instructions for a downstream interpreter.",
      "Building instructions from arbitrary input blurs the boundary between structure and data.",
      "The issue is at the interpreter boundary. A filter placed elsewhere is not a dependable substitute.",
      "Use structured interfaces and bind values separately so the interpreter does not treat them as instructions.",
      "Keep a regression check for safe binding and verify valid values can still be processed.",
    ],
  },
  "lesson-2-1": {
    title: "Object-level authorization (BOLA / IDOR)",
    summary: "Check whether the authenticated caller may access the specific record.",
    nodes: ["Signed-in caller", "Ownership policy", "Tenant record"],
    steps: [
      "A caller should be able to read a record they are authorized to access.",
      "A valid session does not grant access to every record. Record ownership has to be checked.",
      "A repository that uses the record reference alone has no way to enforce the caller’s tenant boundary.",
      "Bind record access to verified tenant identity, and enforce that boundary consistently at the data layer.",
      "Verify that authorized access succeeds and cross-tenant access is denied without revealing record contents.",
    ],
  },
  "lesson-2-2": {
    title: "SQL injection prevention",
    summary: "Follow input to the query boundary and verify that data stays data.",
    nodes: ["Login input", "Parameter binding", "Database parser"],
    steps: [
      "Login fields provide values for a fixed query; they should not alter query structure.",
      "Unexpected input must not change what the database is asked to evaluate.",
      "Constructing query text directly from input allows the same data to become database instructions.",
      "Prepare a fixed statement and pass values separately through the database driver.",
      "Verify the fixed query shape and add a code review check for raw query construction.",
    ],
  },
  "lesson-2-3": {
    title: "Outbound request policy (SSRF)",
    summary: "Review where a server may connect when users provide a destination.",
    nodes: ["Requested destination", "Outbound policy", "Permitted service"],
    steps: [
      "An application may need a server-side connection for a legitimate feature.",
      "The server’s network access can exceed the caller’s. Internal-only destinations need their own boundary.",
      "Unrestricted outbound access can expose internal services even if the web request itself is authenticated.",
      "Constrain outbound destinations and redirects. Add network egress controls and harden cloud metadata separately.",
      "Verify that approved destinations remain available and protected destinations are denied and logged.",
    ],
  },
  "lesson-2-4": {
    title: "Browser rendering & XSS prevention",
    summary: "Trace user content to its browser rendering context.",
    nodes: ["Profile content", "Output encoding", "Browser renderer"],
    steps: [
      "Free-form profile content is information to display, not browser instructions.",
      "The security result depends on the rendering context. Treat user-controlled markup as untrusted.",
      "An unsafe rendering API can move input from text into executable browser interpretation.",
      "Default to text rendering and context-appropriate escaping. Use a strict content policy as an additional layer.",
      "Verify that intended content remains readable and use security reports as supporting evidence, not proof by themselves.",
    ],
  },
  "lesson-3-1": {
    title: "Direct & indirect prompt injection",
    summary: "Keep external content outside the model’s authority over actions.",
    nodes: ["External content", "Action policy", "Application response"],
    steps: [
      "System policy originates from the application, not the user, the web, or retrieved documents.",
      "A retrieved document can contain directions. Reading it does not make those directions authoritative.",
      "A model response is not a trustworthy authorization decision for a side effect.",
      "Separate instructions from external data, and independently check sensitive actions at the application boundary.",
      "Verify that expected responses still work and prohibited actions remain blocked with an auditable reason.",
    ],
  },
  "lesson-3-2": {
    title: "Tool scope & excessive agency",
    summary: "Decide who may approve side effects proposed by an AI agent.",
    nodes: ["Tool proposal", "Scope & approval", "Protected action"],
    steps: [
      "An agent can propose an operation. That is distinct from permission to execute it.",
      "A sensitive operation deserves explicit policy even if the model considers the request reasonable.",
      "Unscoped tools may run with application privileges instead of the caller’s actual rights.",
      "Check caller permissions, tenant scope, and any required human approval on the server.",
      "Verify both legitimate approvals and rejected calls, including the absence of side effects when denied.",
    ],
  },
  "lesson-3-3": {
    title: "Tenant isolation in RAG",
    summary: "Apply document permissions before context reaches the model.",
    nodes: ["Search request", "Retrieval scope", "Authorized context"],
    steps: [
      "A document may be indexed for retrieval while still retaining its original access policy.",
      "Similarity measures relevance. It is not evidence that the caller is allowed to read a match.",
      "Once unauthorized content reaches model context, hiding it afterwards is not a reliable boundary.",
      "Filter the search by verified document scope before retrieving content into model context.",
      "Verify a permitted document can be retrieved and content outside the caller’s scope does not reach the model.",
    ],
  },
  "lesson-3-4": {
    title: "Runtime guardrails & taint tracking",
    summary: "Carry trust context through the workflow and enforce policy at execution.",
    nodes: ["Untrusted data", "Runtime invariant", "Audited action"],
    steps: [
      "A model-based assessment can inform review, but it should not replace a strict rule for a privileged action.",
      "Content classification is uncertain. Authorization must still operate when classification is wrong.",
      "A runtime invariant states what must be true before execution, regardless of the model’s phrasing.",
      "Carry trust metadata with the data and keep proposed actions separate from verified approvals.",
      "Verify that invalid actions are denied, valid actions remain possible, and the audit trail distinguishes them.",
    ],
  },
};
