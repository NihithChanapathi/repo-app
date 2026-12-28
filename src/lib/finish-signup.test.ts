import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { confirmSignupCode } from "./finish-signup";

const ID = "5af503f1-6409-4a76-aba2-a6112ff037cf";
const input = { email: "sam@ncsu.edu", code: "123456", password: "long enough", name: "Sam Lee" };

function setup({ verify = null, password = null, profile = null }: Record<string, object | null> = {}) {
  const query = { update: vi.fn(), eq: vi.fn(), select: vi.fn(), single: vi.fn() };
  query.update.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.select.mockReturnValue(query);
  query.single.mockResolvedValue({ error: profile });
  const updateUser = vi.fn().mockResolvedValue({ error: password });
  // The name stored at sign-up may have been chosen by someone else, so it must be ignored.
  const user = { id: ID, user_metadata: { display_name: "Not Sam" } };
  const verifyOtp = vi.fn().mockResolvedValue({ data: { user }, error: verify });
  const from = vi.fn(() => query);
  return { client: { from, auth: { verifyOtp, updateUser } } as unknown as SupabaseClient, from, query, updateUser };
}

describe("confirmSignupCode", () => {
  it("saves the password and the typed name once the code is accepted", async () => {
    const { client, updateUser, query } = setup();
    expect(await confirmSignupCode(client, input)).toEqual({ needsSetup: false });
    expect(updateUser).toHaveBeenCalledWith({ password: input.password });
    expect(query.update).toHaveBeenCalledWith({ display_name: "Sam Lee" });
    expect(query.eq).toHaveBeenCalledWith("id", ID);
  });

  it("changes nothing when the code is wrong", async () => {
    const { client, updateUser, from } = setup({ verify: { code: "otp_expired" } });
    expect((await confirmSignupCode(client, input)).problem).toMatch(/wrong or has expired/);
    expect(updateUser).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });

  it.each([
    ["the password wasn't saved", { password: { code: "weak_password" } }, true],
    ["the name wasn't saved", { profile: { code: "PGRST116" } }, true],
    ["the password was already saved", { password: { code: "same_password" } }, false],
  ])("when %s, needsSetup is right", async (_label, errors, expected) => {
    expect(await confirmSignupCode(setup(errors).client, input)).toEqual({ needsSetup: expected });
  });
});
