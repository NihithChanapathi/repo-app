"use client";

import { useActionState } from "react";
import FormError from "@/components/FormError";
import { updateDisplayName, type ProfileFormState } from "@/app/actions";
import { DISPLAY_NAME_MAX } from "@/lib/profile";

const initialState: ProfileFormState = { status: "idle", message: "" };

export default function ProfileForm({ displayName }: { displayName: string }) {
  const [state, formAction, pending] = useActionState(updateDisplayName, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <label htmlFor="display_name" className="field-label">
        Display name
      </label>
      <input
        id="display_name"
        name="display_name"
        defaultValue={displayName}
        required
        maxLength={DISPLAY_NAME_MAX}
        autoComplete="nickname"
        className="field"
      />
      <p className="text-sm text-soft">Buyers and sellers on your campus see this name.</p>
      {state.status === "error" && <FormError>{state.message}</FormError>}
      {state.status === "success" && (
        <p role="status" className="rounded-sm bg-leaf p-3 text-[0.9375rem]">{state.message}</p>
      )}
      <button
        disabled={pending}
        className="btn w-full"
      >
        {pending ? "Saving…" : "Save name"}
      </button>
    </form>
  );
}
