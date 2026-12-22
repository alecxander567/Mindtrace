import { hash, verify } from "@node-rs/argon2";

/** Hashes a password with Argon2id (the library default). */
export function hashPassword(password: string): Promise<string> {
  return hash(password);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    // A malformed stored hash must behave like a failed login.
    return false;
  }
}
