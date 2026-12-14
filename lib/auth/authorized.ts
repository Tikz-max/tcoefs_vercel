// Decides whether a signed-in Supabase user is an authorised administrator.
// Pure and dependency-free so it can run in middleware, routes and the browser.
//
// Two ways in:
//   1. The centre's shared account (email + password), or any email listed in
//      NEXT_PUBLIC_AUTHORIZED_ADMINS. The email must be confirmed, which only
//      happens once someone has opened a code or link sent to that inbox.
//   2. A GitHub account whose username is listed in NEXT_PUBLIC_AUTHORIZED_ADMINS.
// The database applies the same rule in public.is_admin().

type MaybeUser = {
  email?: string | null;
  email_confirmed_at?: string | null;
  user_metadata?: Record<string, any> | null;
  app_metadata?: Record<string, any> | null;
  identities?: { provider?: string; identity_data?: Record<string, any> | null }[] | null;
} | null;

/** The centre's shared admin login. */
export const CENTRE_ADMIN_EMAIL = "info.tcoefs@gmail.com";

/** Set after a code sign-in so the dashboard asks for a new password. */
export const SET_PASSWORD_FLAG = "tcoefs-admin-set-password";

export function authorizedAdmins(): string[] {
  return (process.env.NEXT_PUBLIC_AUTHORIZED_ADMINS ?? "")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
}

/** GitHub username as reported by the provider (not user-editable data). */
export function githubUsername(user: MaybeUser): string | null {
  if (!user) return null;
  const identity = user.identities?.find((i) => i.provider === "github");
  const fromIdentity =
    identity?.identity_data?.user_name ??
    identity?.identity_data?.preferred_username;
  const fromMetadata =
    user.user_metadata?.user_name ?? user.user_metadata?.preferred_username;
  const name = fromIdentity ?? fromMetadata;
  return typeof name === "string" ? name.toLowerCase() : null;
}

/** The user's email, only once its owner has proved they can read that inbox. */
export function confirmedEmail(user: MaybeUser): string | null {
  if (!user?.email || !user.email_confirmed_at) return null;
  return user.email.trim().toLowerCase();
}

export function isCentreAccount(user: MaybeUser): boolean {
  return confirmedEmail(user) === CENTRE_ADMIN_EMAIL;
}

export function isAuthorizedAdmin(user: MaybeUser): boolean {
  const allowed = authorizedAdmins();
  const email = confirmedEmail(user);
  if (email && (email === CENTRE_ADMIN_EMAIL || allowed.includes(email))) {
    return true;
  }
  const name = githubUsername(user);
  return !!name && allowed.includes(name);
}
