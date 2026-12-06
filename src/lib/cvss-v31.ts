// FIRST CVSS v3.1 specification, sections 7.1 and 7.4:
// https://www.first.org/cvss/v3.1/specification-document
const weights: Record<string, Record<string, number>> = {
  AV: { N: 0.85, A: 0.62, L: 0.55, P: 0.2 },
  AC: { L: 0.77, H: 0.44 },
  PR: { N: 0.85, L: 0.62, H: 0.27 },
  UI: { N: 0.85, R: 0.62 },
  C: { N: 0, L: 0.22, H: 0.56 },
  I: { N: 0, L: 0.22, H: 0.56 },
  A: { N: 0, L: 0.22, H: 0.56 },
};

export function cvssV31Base(vector: string): number {
  const [version, ...parts] = vector.split("/");
  const metrics = new Map<string, string>();
  if (version !== "CVSS:3.1") throw new Error("Expected CVSS v3.1");
  for (const part of parts) {
    const [key, value, extra] = part.split(":");
    if (extra !== undefined || metrics.has(key) || !value || !(Object.hasOwn(weights, key) || key === "S")) {
      throw new Error("Invalid CVSS v3.1 base metric");
    }
    metrics.set(key, value);
  }
  const scope = metrics.get("S");
  if (scope !== "U" && scope !== "C") throw new Error("Missing or invalid scope");
  const changed = scope === "C";
  function weight(key: string) {
    const value = metrics.get(key);
    if (!value || !Object.hasOwn(weights[key], value)) throw new Error("Missing or invalid " + key);
    if (changed && key === "PR" && value !== "N") return value === "L" ? 0.68 : 0.5;
    return weights[key][value];
  }
  const iss = 1 - (1 - weight("C")) * (1 - weight("I")) * (1 - weight("A"));
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss;
  const exploitability = 8.22 * weight("AV") * weight("AC") * weight("PR") * weight("UI");
  if (impact <= 0) return 0;
  const raw = Math.min((changed ? 1.08 : 1) * (impact + exploitability), 10);
  return Math.ceil(Math.round(raw * 100000) / 10000) / 10;
}

export function cvssV31Display(vector: string) {
  const base = cvssV31Base(vector);
  const severity = base >= 9 ? "Critical" : base >= 7 ? "High" : base >= 4 ? "Medium" : base > 0 ? "Low" : "None";
  return { base, score: base.toFixed(1), severity };
}

// Shared published assessment inputs. Keep this file identical in both repositories.
export const labVectors = [
  "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:N/I:H/A:L",
  "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:N/A:N",
  "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:N/A:N",
  "CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:H/I:L/A:N",
  "CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N",
] as const;
export const labRatings = labVectors.map(cvssV31Display);
