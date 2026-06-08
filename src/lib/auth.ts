import { cookies } from "next/headers";
import { compare, hash } from "bcryptjs";
import {
  createSessionRecord,
  createUserRecord,
  deleteSessionRecord,
  findUserByEmail,
  getUserBySession
} from "@/lib/data";
import type { UserSafe } from "@/lib/types";

export const SESSION_COOKIE = "campuscompass_session";

export async function getCurrentUser(): Promise<UserSafe | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  return getUserBySession(sessionId);
}

export async function getCurrentSessionId() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value;
}

export async function setSessionCookie(sessionId: string) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE,
    value: sessionId,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function signUp(name: string, email: string, password: string) {
  const passwordHash = await hash(password, 12);
  const user = await createUserRecord(name, email, passwordHash);
  const session = await createSessionRecord(user.id);
  await setSessionCookie(session.id);
  return user;
}

export async function login(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) throw new Error("Invalid email or password.");

  const valid = await compare(password, user.passwordHash);
  if (!valid) throw new Error("Invalid email or password.");

  const session = await createSessionRecord(user.id);
  await setSessionCookie(session.id);
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function logout() {
  const sessionId = await getCurrentSessionId();
  await deleteSessionRecord(sessionId);
  await clearSessionCookie();
}
