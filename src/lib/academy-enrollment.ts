import "server-only";
import { readAcademyAdminConfig } from "./academy-admin";
import { academyDatabaseAccessReady } from "./academy-member";

export function academyWaitlistReady() {
  return academyDatabaseAccessReady() && Boolean(readAcademyAdminConfig());
}
