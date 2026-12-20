"use client";

import { useActionState } from "react";
import { updateDisplayName, type ProfileFormState } from "@/app/actions";
import { DISPLAY_NAME_MAX } from "@/lib/profile";

const initialState: ProfileFormState = { status: "idle", message: "" };

export default function ProfileForm({ displayName }: { displayName: string }) {
  const [state, formAction, pending] = useActionState(updateDisplayName, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-3">
      <label htmlFor="display_name" className="mb-1 block text-sm font-medium">
        Display name
      </label>
      <input
        id="display_name"
        name="display_name"
        defaultValue={displayName}
        required
        maxLength={DISPLAY_NAME_MAX}
        autoComplete="nickname"
        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2"
      />
      <p className="text-xs text-neutral-500">Buyers and sellers on your campus see this name.</p>
      {state.status === "error" && <p className="text-sm text-red-600">{state.message}</p>}
      {state.status === "success" && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{state.message}</p>
      )}
      <button
        disabled={pending}
        className="w-full rounded-lg bg-neutral-900 py-2 font-medium text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
