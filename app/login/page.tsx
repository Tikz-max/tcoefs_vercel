"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Github, Loader2, TriangleAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  CENTRE_ADMIN_EMAIL,
  SET_PASSWORD_FLAG,
  isAuthorizedAdmin,
} from "@/lib/auth/authorized";

function describeError(code: string | null, detail: string | null) {
  if (!code) return null;
  if (code === "auth_failed") {
    return "Sign-in could not be completed. The link may have expired or been opened in a different browser. Please ask for a new code.";
  }
  if (code === "access_denied") {
    return "Sign-in was cancelled.";
  }
  return detail || "Sign-in failed. Please try again.";
}

function friendly(message: string | undefined) {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "That email and password do not match. If no password has been set yet, use “Email me a code” below.";
  }
  if (m.includes("email not confirmed")) {
    return "This email has not been confirmed yet. Use “Email me a code” below.";
  }
  if (m.includes("signups not allowed") || m.includes("user not found")) {
    return "This email is not an admin login. Use the centre’s admin email.";
  }
  if (m.includes("expired") || m.includes("invalid") || m.includes("otp")) {
    return "That code is wrong or has expired. Check the latest email, or ask for a new code.";
  }
  if (m.includes("rate") || m.includes("security purposes") || m.includes("too many")) {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  return "Something went wrong. Please try again.";
}

const field =
  "h-12 w-full rounded-md border border-[#c6cdc4] bg-white px-3.5 text-[1rem] text-ink outline-none transition-colors focus:border-forest focus:ring-2 focus:ring-forest/20";
const label = "block text-[0.875rem] font-semibold text-ink";
const primary =
  "flex h-12 w-full items-center justify-center gap-2 rounded-md bg-forest text-[0.9375rem] font-semibold text-white transition-colors duration-200 hover:bg-leaf disabled:opacity-60";

function LoginForm() {
  const [mode, setMode] = useState<"password" | "code">("password");
  const [email, setEmail] = useState(CENTRE_ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<null | "password" | "send" | "verify" | "github">(null);
  const [checking, setChecking] = useState(true);
  const [clientError, setClientError] = useState<string | null>(null);
  const router = useRouter();
  const params = useSearchParams();
  const [supabase] = useState(() => createClient());

  const message =
    clientError ??
    describeError(
      params.get("error"),
      params.get("error_description") ?? params.get("detail"),
    );

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user && isAuthorizedAdmin(user)) router.push("/admin");
      else setChecking(false);
    });
  }, [router, supabase]);

  const cleanEmail = () => email.trim().toLowerCase();

  const finish = async (afterCode: boolean) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !isAuthorizedAdmin(user)) {
      await supabase.auth.signOut();
      setClientError("This account is not an authorised administrator.");
      setBusy(null);
      return;
    }
    if (afterCode) {
      try {
        sessionStorage.setItem(SET_PASSWORD_FLAG, "1");
      } catch {
        /* private mode: the dashboard still offers Change password */
      }
    }
    router.push("/admin");
  };

  const signInWithPassword = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("password");
    setClientError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail(),
      password,
    });
    if (error) {
      setClientError(friendly(error.message));
      setBusy(null);
      return;
    }
    await finish(false);
  };

  const sendCode = async () => {
    const to = cleanEmail();
    if (!to.includes("@")) {
      setClientError("Enter the admin email first.");
      return;
    }
    setBusy("send");
    setClientError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: to,
      options: {
        // Only the centre's own inbox may create the account; anyone else
        // must already exist.
        shouldCreateUser: to === CENTRE_ADMIN_EMAIL,
        emailRedirectTo: `${window.location.origin}/auth/callback?set_password=1`,
      },
    });
    setBusy(null);
    if (error) {
      setClientError(friendly(error.message));
      return;
    }
    setCode("");
    setMode("code");
  };

  const verifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setBusy("verify");
    setClientError(null);
    const { error } = await supabase.auth.verifyOtp({
      email: cleanEmail(),
      token: code.replace(/\s/g, ""),
      type: "email",
    });
    if (error) {
      setClientError(friendly(error.message));
      setBusy(null);
      return;
    }
    await finish(true);
  };

  const signInWithGitHub = async () => {
    setBusy("github");
    setClientError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setClientError("Could not start GitHub sign-in. Please try again.");
      setBusy(null);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-8 shadow-[0_16px_40px_-20px_rgb(15_23_42_/_0.25)] sm:p-10">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/brand/tcoefs-logo.png"
            alt="TCoEFS crest"
            width={104}
            height={90}
            priority
            className="h-16 w-auto"
          />
          <h1 className="mt-5 text-[1.5rem] font-semibold text-ink">
            TCoEFS Admin
          </h1>
          <p className="mt-1.5 text-[0.9375rem] text-stone">
            Sign in to manage the website content.
          </p>
        </div>

        {message && (
          <div
            role="alert"
            className="mt-6 flex gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-[0.875rem] text-red-800"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <p>{message}</p>
          </div>
        )}

        {checking ? (
          <div className="mt-8 flex items-center justify-center gap-2 text-stone">
            <Loader2 className="size-4 animate-spin" /> Checking your session…
          </div>
        ) : mode === "password" ? (
          <>
            <form onSubmit={signInWithPassword} className="mt-7 grid gap-4">
              <div>
                <label htmlFor="admin-email" className={label}>
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${field} mt-1.5`}
                />
              </div>
              <div>
                <label htmlFor="admin-password" className={label}>
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${field} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    aria-label={show ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 grid w-12 place-items-center text-stone hover:text-ink"
                  >
                    {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={busy !== null} className={primary}>
                {busy === "password" ? (
                  <>
                    <Loader2 className="size-5 animate-spin" /> Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="mt-5 rounded-md bg-mist px-4 py-3.5 text-[0.875rem] leading-relaxed text-stone">
              First time, or forgot the password?{" "}
              <button
                type="button"
                onClick={sendCode}
                disabled={busy !== null}
                className="font-semibold text-pine underline-offset-2 hover:underline disabled:opacity-60"
              >
                {busy === "send" ? "Sending…" : "Email me a code"}
              </button>
              <span className="mt-1 block text-[0.8125rem]">
                It goes to the email above. After signing in you can set a new
                password.
              </span>
            </div>

            <div className="mt-7 flex items-center gap-3 text-[0.8125rem] text-stone">
              <span className="h-px flex-1 bg-line" /> or{" "}
              <span className="h-px flex-1 bg-line" />
            </div>
            <button
              type="button"
              onClick={signInWithGitHub}
              disabled={busy !== null}
              className="mt-5 flex h-12 w-full items-center justify-center gap-3 rounded-md border border-[#c6cdc4] bg-white text-[0.9375rem] font-semibold text-ink transition-colors duration-200 hover:border-ink disabled:opacity-60"
            >
              {busy === "github" ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <Github className="size-5" />
              )}
              Sign in with GitHub
            </button>
          </>
        ) : (
          <form onSubmit={verifyCode} className="mt-7 grid gap-4">
            <p className="text-[0.9375rem] leading-relaxed text-ink">
              We sent an email to <strong>{cleanEmail()}</strong>. Enter the
              code from it, or open the link in it on this device.
            </p>
            <div>
              <label htmlFor="admin-code" className={label}>
                Code
              </label>
              <input
                id="admin-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9 ]{6,12}"
                required
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`${field} mt-1.5 tracking-[0.3em]`}
              />
            </div>
            <button type="submit" disabled={busy !== null} className={primary}>
              {busy === "verify" ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> Checking…
                </>
              ) : (
                "Sign in with code"
              )}
            </button>
            <div className="flex flex-wrap justify-between gap-2 text-[0.875rem]">
              <button
                type="button"
                onClick={() => {
                  setMode("password");
                  setClientError(null);
                }}
                className="min-h-10 font-semibold text-pine"
              >
                Back to password
              </button>
              <button
                type="button"
                onClick={sendCode}
                disabled={busy !== null}
                className="min-h-10 font-semibold text-pine disabled:opacity-60"
              >
                {busy === "send" ? "Sending…" : "Send a new code"}
              </button>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-[0.8125rem] leading-relaxed text-stone">
          Access is limited to authorised administrators.
        </p>
        <p className="mt-4 text-center">
          <Link href="/" className="text-[0.875rem] font-semibold text-pine">
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
