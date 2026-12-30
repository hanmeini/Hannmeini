export const ADMIN_EMAIL = "ahmadraihan607@gmail.com";
export const ADMIN_SESSION_COOKIE = "admin_session";

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  return (
    typeof email === "string" &&
    email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}
