const subject = "Cybersecurity Mentorship Cohort Application";

const body = [
  "Hi Richard,",
  "",
  "I’m interested in joining the next Application Security & AI Defense mentorship cohort.",
  "",
  "Name:",
  "Current role or engineering background:",
  "Learning focus (AppSec, AI/LLM security, or both):",
  "What I hope to get out of the cohort:",
  "",
  "Thanks,",
].join("\r\n");

/** Creates a draft URL only. Opening it neither submits nor stores an application. */
export function academyApplicationHref(recipient: string): string {
  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
