import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  academyCookie,
  readAcademyConfig,
  verifyAcademySession,
  type AcademyDestination,
} from "./academy-access";

export async function hasAcademySession() {
  const store = await cookies();
  return verifyAcademySession(readAcademyConfig(), store.get(academyCookie)?.value);
}

export async function requireAcademyMember(destination: AcademyDestination) {
  if (!(await hasAcademySession())) redirect(`/academy?next=${destination}`);
}
