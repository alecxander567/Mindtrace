import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../../src/utils/password.js";

describe("password hashing", () => {
  it("hashes and verifies a password", async () => {
    const password = "correct horse battery staple";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toContain(password);
    await expect(verifyPassword(passwordHash, password)).resolves.toBe(true);
    await expect(verifyPassword(passwordHash, "wrong password")).resolves.toBe(false);
  });

  it("uses a unique salt for each hash", async () => {
    const [first, second] = await Promise.all([
      hashPassword("same password"),
      hashPassword("same password"),
    ]);

    expect(first).not.toBe(second);
  });

  it("treats a malformed hash as a failed verification", async () => {
    await expect(verifyPassword("not-a-hash", "password")).resolves.toBe(false);
  });
});
