import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

const ADMIN_COOKIE_NAME = "campus_lf_admin";
const EXPECTED_CODE = process.env.ADMIN_CODE || "campus2026";

export default async function AdminAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const isAdmin = cookieStore.get(ADMIN_COOKIE_NAME)?.value === "1";

  async function loginAdmin(formData: FormData) {
    "use server";
    const code = (formData.get("code") as string)?.trim() || "";
    if (code !== EXPECTED_CODE) {
      redirect("/admin?error=1");
    }

    const store = await cookies();
    store.set(ADMIN_COOKIE_NAME, "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    redirect("/");
  }

  async function logoutAdmin() {
    "use server";
    const store = await cookies();
    store.delete(ADMIN_COOKIE_NAME);
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-[#F3F5F7] text-[#344054] py-12 px-4 sm:px-6">
      <main className="max-w-md mx-auto bg-white border border-[#DCE3E9] rounded-md p-6 sm:p-8 space-y-6 shadow-[0_1px_3px_rgba(23,54,83,0.04)]">
        <Link
          href="/"
          className="text-xs font-semibold text-[#173653] hover:underline inline-block"
        >
          ← Zurück zur Übersicht
        </Link>

        <div className="space-y-1 border-b border-[#DCE3E9] pb-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#526477]">
            Projekt-Verwaltung
          </span>
          <h1 className="text-xl font-bold text-[#173653]">
            Admin-Modus für Testdaten
          </h1>
          <p className="text-xs text-[#526477] leading-relaxed">
            Nur im aktivierten Admin-Modus lassen sich Einträge als erledigt markieren oder löschen.
          </p>
        </div>

        {params.error === "1" && !isAdmin && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-md">
            Falscher Admin-Code. Bitte erneut versuchen.
          </div>
        )}

        {isAdmin ? (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs p-3.5 rounded-md">
              <strong>Admin-Modus ist aktiv.</strong> Status-Änderungen und Löschen sind freigeschaltet.
            </div>

            <form action={logoutAdmin}>
              <button
                type="submit"
                className="w-full text-xs font-semibold bg-[#F3F5F7] hover:bg-[#DCE3E9] text-[#344054] px-4 py-2.5 rounded-md border border-[#DCE3E9] transition cursor-pointer"
              >
                Admin-Modus beenden
              </button>
            </form>
          </div>
        ) : (
          <form action={loginAdmin} className="space-y-4">
            <div>
              <label
                htmlFor="code"
                className="block text-xs font-semibold text-[#173653] mb-1.5"
              >
                Admin-Code
              </label>
              <input
                id="code"
                name="code"
                type="password"
                required
                placeholder="Admin-Code eingeben"
                className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full text-xs font-semibold bg-[#173653] hover:bg-[#122a40] text-white px-4 py-2.5 rounded-md transition cursor-pointer"
            >
              Admin-Modus aktivieren
            </button>
          </form>
        )}
      </main>
    </div>
  );
}