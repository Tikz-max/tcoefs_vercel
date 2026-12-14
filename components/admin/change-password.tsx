"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SET_PASSWORD_FLAG } from "@/lib/auth/authorized";

const MIN = 10;

/** Dialog that sets the password of the signed-in admin account. */
export function ChangePassword({
  open,
  onClose,
  firstTime = false,
}: {
  open: boolean;
  onClose: () => void;
  firstTime?: boolean;
}) {
  const [supabase] = useState(() => createClient());
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      setPassword("");
      setConfirm("");
      setError(null);
      setDone(false);
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < MIN) {
      setError(`Use at least ${MIN} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({
      password,
      data: { desk_password_set: true },
    });
    setBusy(false);
    if (err) {
      const m = err.message.toLowerCase();
      setError(
        m.includes("different from the old")
          ? "Choose a password different from the current one."
          : m.includes("reauthenticat")
            ? "For safety, sign out and sign in again with an emailed code, then set the password."
            : m.includes("weak") || m.includes("password should")
              ? "That password is too weak. Make it longer, with a mix of words and numbers."
              : "The password could not be saved. Please try again.",
      );
      return;
    }
    try {
      sessionStorage.removeItem(SET_PASSWORD_FLAG);
    } catch {
      /* ignore */
    }
    setDone(true);
  };

  const field =
    "mt-1.5 h-12 w-full rounded-md border border-[#c6cdc4] bg-white px-3.5 text-[1rem] text-ink outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="pw-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-black/40"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
        <h2 id="pw-title" className="flex items-center gap-2 text-[1.125rem] font-semibold">
          <KeyRound className="size-5 text-forest" />
          {firstTime ? "Set the admin password" : "Change the admin password"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 grid size-10 place-items-center rounded-md text-stone hover:bg-mist hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </div>

      {done ? (
        <div className="px-6 py-6">
          <p className="flex items-center gap-2 font-semibold text-forest">
            <CheckCircle2 className="size-5" /> Password saved
          </p>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">
            From now on, sign in with the centre email and this password. The
            same login works on the blog desk once its password is set there.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-5 h-11 w-full rounded-md bg-forest font-semibold text-white hover:bg-leaf"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={save} className="grid gap-4 px-6 py-5">
          {firstTime && (
            <p className="text-[0.9375rem] leading-relaxed text-stone">
              You signed in with an emailed code. Choose the password the team
              will use from now on.
            </p>
          )}
          <div>
            <label htmlFor="pw-new" className="text-[0.875rem] font-semibold">
              New password
            </label>
            <div className="relative">
              <input
                id="pw-new"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                minLength={MIN}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${field} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute bottom-0 right-0 grid h-12 w-12 place-items-center text-stone hover:text-ink"
              >
                {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
            <p className="mt-1.5 text-[0.8125rem] text-stone">
              At least {MIN} characters. A short phrase is easier to remember.
            </p>
          </div>
          <div>
            <label htmlFor="pw-confirm" className="text-[0.875rem] font-semibold">
              Type it again
            </label>
            <input
              id="pw-confirm"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={field}
            />
          </div>
          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2.5 text-[0.875rem] text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex h-12 items-center justify-center gap-2 rounded-md bg-forest font-semibold text-white hover:bg-leaf disabled:opacity-60"
          >
            {busy && <Loader2 className="size-5 animate-spin" />}
            Save password
          </button>
        </form>
      )}
    </dialog>
  );
}
