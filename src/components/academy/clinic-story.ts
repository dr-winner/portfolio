export type ClinicDecisionKey = "queue" | "role" | "assistant";
export type ClinicChoices = Partial<Record<ClinicDecisionKey, string>>;
type Tone = "neutral" | "safe" | "hold" | "risk";
type Glyph = "person" | "desk" | "cloud" | "records" | "ticket" | "policy" | "assistant" | "help";
type Node = { x: number; y: number; title: string; label: string; glyph: Glyph; tone?: Tone };
type Route = { d: string; tone: Tone };
type Scene = {
  title: string; note: string; tone: Tone;
  labels: readonly [string, string]; values: readonly [string, string];
  nodes: Node[]; routes: Route[];
};

export const clinicBeats = [
  { id: "outage", label: "Network drops", headline: "The connection goes dark.", context: "It’s Monday morning. The desk is open, but the clinic can no longer verify who may access a patient record." },
  { id: "queue", label: "Front desk", headline: "Keep the queue moving.", context: "" },
  { id: "role", label: "Staff access", headline: "The roster has changed.", context: "" },
  { id: "assistant", label: "AI assistant", headline: "The assistant asks for context.", context: "" },
  { id: "restore", label: "Reconnect", headline: "The link is back. Now verify.", context: "Connectivity lets the clinic ask for a fresh access decision. It does not make yesterday’s permissions valid." },
] as const;

export type ClinicBeatId = (typeof clinicBeats)[number]["id"];

const node = (x: number, y: number, title: string, label: string, glyph: Glyph, tone?: Tone): Node =>
  ({ x, y, title, label, glyph, tone });
const route = (d: string, tone: Tone): Route => ({ d, tone });

export function clinicScene(beat: ClinicBeatId, choices: ClinicChoices): Scene {
  if (beat === "outage") return {
    title: "Connection lost", note: "The front desk is still open. Current authorization is unavailable.",
    tone: "hold", labels: ["Network", "Record access"], values: ["Offline", "Unverified"],
    nodes: [
      node(125, 155, "Front desk", "Local work available", "desk", "safe"),
      node(320, 155, "Network", "Connection lost", "cloud", "hold"),
      node(515, 155, "Patient records", "Not opened", "records"),
    ],
    routes: [route("M177 145 H266", "hold"), route("M374 145 H463", "neutral")],
  };

  if (beat === "queue") {
    const pick = choices.queue;
    const state = pick === "placeholder"
      ? { title: "Anonymous ticket issued", status: "Queued locally", note: "The queue advances with a temporary number. No patient record needs to open.", tone: "safe" }
      : pick === "wait"
        ? { title: "Queue paused", status: "Check-in on hold", note: "Records stay closed, but safe local work also stops.", tone: "hold" }
        : pick === "cache"
          ? { title: "Stale data would be exposed", status: "Disclosure risk", note: "The cached list cannot prove who still has access. No record is opened in this simulation.", tone: "risk" }
          : { title: "A walk-in arrives", status: "Decision pending", note: "Find a way to help the visitor without opening a patient record.", tone: "neutral" };
    const tone = state.tone as Tone;
    return {
      ...state, tone, labels: ["Network", "Front desk"], values: ["Offline", state.status],
      nodes: [
        node(120, 110, "Walk-in", "Waiting to check in", "person"),
        node(320, 170, "Front desk", "No fresh access check", "desk"),
        node(520, 95, pick === "cache" ? "Cached list" : "Queue ticket", pick === "cache" ? "Not safe to open" : pick === "placeholder" ? "No patient details" : "Local-only option", pick === "cache" ? "records" : "ticket", tone),
      ],
      routes: [route("M172 100 H225 Q249 100 249 126 V160 H268", "neutral"), route("M372 160 H429 Q451 160 451 134 V85 H467", tone)],
    };
  }

  if (beat === "role") {
    const pick = choices.role;
    const tone = pick === "readonly" ? "risk" : pick === "verify" ? "hold" : "neutral";
    return {
      title: pick === "readonly" ? "Read-only would still disclose" : pick === "verify" ? "Access waits for verification" : "The old role is no longer proof",
      note: pick === "readonly" ? "Blocking edits doesn’t make viewing safe. The simulation does not open the former team’s schedule."
        : pick === "verify" ? "Pause access to the former team’s schedule, not the whole front desk. Only the current assignment can settle the request."
          : "The old role still appears on screen. What should happen at the access check?",
      tone, labels: ["Role on screen", "Schedule"], values: ["Stale", pick === "readonly" ? "Disclosure risk" : pick ? "Awaiting verification" : "Not opened"],
      nodes: [
        node(120, 95, "Reassigned staff", "Old role still on screen", "person"),
        node(325, 95, "Access check", "Current role unavailable", "policy", tone),
        node(325, 249, "Former schedule", "Not opened", "records"),
      ],
      routes: [route("M172 85 H272", tone), route("M325 140 V195", "hold")],
    };
  }

  if (beat === "assistant") {
    const pick = choices.assistant;
    const tone = pick === "cached" ? "risk" : pick === "generic" ? "safe" : "neutral";
    return {
      title: pick === "cached" ? "Cached context is unsafe" : pick === "generic" ? "Generic help stays available" : "Not every reply needs a record",
      note: pick === "cached" ? "An assistant cannot rely on stale record access. Patient-specific data stays closed in this simulation."
        : pick === "generic" ? "Non-personal guidance can stay available locally. Patient-specific context waits for a current access check."
          : "The assistant can answer in more than one way. Which route needs an access check?",
      tone, labels: ["Generic guidance", "Record context"], values: [pick === "generic" ? "Available" : "Optional", pick === "cached" ? "Disclosure risk" : "Not retrieved"],
      nodes: [
        node(145, 160, "AI assistant", "Scheduling question", "assistant"),
        node(455, 84, "General guidance", pick === "generic" ? "Safe answer available" : "No patient data", "help", pick === "generic" ? "safe" : "neutral"),
        node(455, 239, "Patient context", "Not retrieved", "records", pick === "cached" ? "risk" : "hold"),
      ],
      routes: [
        route("M198 150 H300 Q329 150 329 125 V74 H401", pick === "generic" ? "safe" : "neutral"),
        route("M198 150 H301 Q329 150 329 180 V229 H401", pick === "cached" ? "risk" : "hold"),
      ],
    };
  }

  const queued = choices.queue === "placeholder";
  return {
    title: "Connection restored, access still scoped",
    note: queued ? "The anonymous ticket can now be reconciled after verification. The old role is not reused."
      : "Fresh role and record checks become possible again. No offline ticket is waiting to reconcile.",
    tone: "safe", labels: ["Network", "Permission"], values: ["Online", "Check current scope"],
    nodes: [
      node(115, 105, queued ? "Local ticket" : "Front desk", queued ? "Ready to reconcile" : "No queued ticket", queued ? "ticket" : "desk", queued ? "safe" : "neutral"),
      node(320, 180, "Access check", "Current role + scope", "policy", "safe"),
      node(520, 100, "Patient records", "Only if authorized", "records"),
      node(520, 250, "Old assignment", "Not reinstated", "person", "hold"),
    ],
    routes: [
      route("M166 95 H218 Q240 95 240 121 V170 H266", "safe"),
      route("M373 170 H425 Q446 170 446 145 V90 H466", "neutral"),
      route("M373 170 H425 Q446 170 446 198 V240 H466", "hold"),
    ],
  };
}
