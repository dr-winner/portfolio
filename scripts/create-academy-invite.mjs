import { createHash, randomBytes } from "node:crypto";

const [member] = process.argv.slice(2);
if (!member || !/^[a-z0-9][a-z0-9_-]{1,63}$/.test(member)) {
  console.error("Usage: node scripts/create-academy-invite.mjs student-01");
  process.exit(1);
}
const code = randomBytes(32).toString("base64url");
const digest = createHash("sha256").update(code).digest("hex");
console.log(`Send to this approved student privately: ${code}`);
console.log(`Add only this entry to ACADEMY_APPROVED_INVITES: ${member}:${digest}`);
