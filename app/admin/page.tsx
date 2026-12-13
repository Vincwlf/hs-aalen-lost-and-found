import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

const ADMIN_COOKIE_NAME = "campus_lf_admin";
const EXPECTED_CODE = process.env.ADMIN_CODE || "campus2026";

const STATUS_LABELS: Record<string, { label: string; badge: string }> = {
  LOST: { label: "Gesucht", badge: "bg-red-50 text-red-700 border-red-200" },
  FOUND: { label: "Gefunden", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  RETURNED: { label: "Abgeholt / Zurückgegeben", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  ARCHIVED: { label: "Geschlossen / Archiviert", badge: "bg-slate-100 text-slate-700 border-slate-300" },
  RESOLVED: { label: "Archiviert (Alt)", badge: "bg-slate-100 text-slate-700 border-slate-300" },
};

export default async function AdminAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; tab?: string }>;
}) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const isAdmin = cookieStore.get(ADMIN_COOKIE_NAME)?.value === "1";
  const activeTab = params.tab || "pending";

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
    redirect("/admin");
  }

  async function logoutAdmin() {
    "use server";
    const store = await cookies();
    store.delete(ADMIN_COOKIE_NAME);
    redirect("/");
  }

  async function approveItem(formData: FormData) {
    "use server";
    const store = await cookies();
    if (store.get(ADMIN_COOKIE_NAME)?.value !== "1") return;
    const id = formData.get("id") as string;
    if (!id) return;

    await prisma.item.update({
      where: { id },
      data: { approved: true },
    });
    revalidatePath("/");
    revalidatePath("/admin");
  }

  async function archiveItem(formData: FormData) {
    "use server";
    const store = await cookies();
    if (store.get(ADMIN_COOKIE_NAME)?.value !== "1") return;
    const id = formData.get("id") as string;
    const status = formData.get("status") as string;
    const internalNote = (formData.get("internalNote") as string)?.trim() || null;
    if (!id || !status) return;

    await prisma.item.update({
      where: { id },
      data: { status, internalNote },
    });
    revalidatePath("/");
    revalidatePath("/admin");
  }

  async function deleteItem(formData: FormData) {
    "use server";
    const store = await cookies();
    if (store.get(ADMIN_COOKIE_NAME)?.value !== "1") return;
    const id = formData.get("id") as string;
    if (!id) return;

    await prisma.item.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/admin");
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F3F5F7] text-[#344054] py-12 px-4 sm:px-6">
        <main className="max-w-md mx-auto bg-white border border-[#DCE3E9] rounded-md p-6 sm:p-8 space-y-6 shadow-[0_1px_3px_rgba(23,54,83,0.04)]">
          <Link href="/" className="text-xs font-semibold text-[#173653] hover:underline inline-block">
            ← Zurück zur Übersicht
          </Link>

          <div className="space-y-1 border-b border-[#DCE3E9] pb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#526477]">
              Projekt-Verwaltung
            </span>
            <h1 className="text-xl font-bold text-[#173653]">Admin-Modus</h1>
            <p className="text-xs text-[#526477] leading-relaxed">
              Zugang zur Freigabe neuer Meldungen (Quality Gate) und zum Hintergrund-Archiv.
            </p>
          </div>

          {params.error === "1" && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-md">
              Falscher Admin-Code. Bitte erneut versuchen.
            </div>
          )}

          <form action={loginAdmin} className="space-y-4">
            <div>
              <label htmlFor="code" className="block text-xs font-semibold text-[#173653] mb-1.5">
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
        </main>
      </div>
    );
  }

  const allItems = await prisma.item.findMany({ orderBy: { createdAt: "desc" } });
  const pendingItems = allItems.filter((i) => !i.approved);
  const activeItems = allItems.filter((i) => i.approved && (i.status === "LOST" || i.status === "FOUND"));
  const archivedItems = allItems.filter(
    (i) => i.approved && (i.status === "RETURNED" || i.status === "ARCHIVED" || i.status === "RESOLVED")
  );

  const visibleItems =
    activeTab === "pending" ? pendingItems : activeTab === "active" ? activeItems : archivedItems;

  return (
    <div className="min-h-screen bg-[#F3F5F7] text-[#344054] py-8 px-4 sm:px-6">
      <main className="max-w-5xl mx-auto space-y-6">
        <div className="bg-white border border-[#DCE3E9] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link href="/" className="text-xs font-semibold text-[#173653] hover:underline">
              ← Zurück zur öffentlichen Übersicht
            </Link>
            <h1 className="text-xl font-bold text-[#173653] mt-1">
              Admin-Verwaltung (Quality Gate &amp; Archiv)
            </h1>
          </div>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="text-xs font-semibold bg-[#F3F5F7] hover:bg-[#DCE3E9] text-[#344054] px-4 py-2 rounded-md border border-[#DCE3E9] cursor-pointer"
            >
              Admin-Modus beenden
            </button>
          </form>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin?tab=pending"
            className={`text-xs font-semibold px-4 py-2 rounded-md border transition ${
              activeTab === "pending"
                ? "bg-amber-600 text-white border-amber-600"
                : "bg-white text-[#344054] border-[#DCE3E9] hover:bg-[#F3F5F7]"
            }`}
          >
            Zur Freigabe ({pendingItems.length})
          </Link>
          <Link
            href="/admin?tab=active"
            className={`text-xs font-semibold px-4 py-2 rounded-md border transition ${
              activeTab === "active"
                ? "bg-[#173653] text-white border-[#173653]"
                : "bg-white text-[#344054] border-[#DCE3E9] hover:bg-[#F3F5F7]"
            }`}
          >
            Aktiv öffentlich ({activeItems.length})
          </Link>
          <Link
            href="/admin?tab=archive"
            className={`text-xs font-semibold px-4 py-2 rounded-md border transition ${
              activeTab === "archive"
                ? "bg-slate-700 text-white border-slate-700"
                : "bg-white text-[#344054] border-[#DCE3E9] hover:bg-[#F3F5F7]"
            }`}
          >
            Hintergrund-Archiv ({archivedItems.length})
          </Link>
        </div>

        {/* Liste */}
        {visibleItems.length === 0 ? (
          <div className="bg-white border border-[#DCE3E9] rounded-md p-8 text-center text-xs text-[#526477]">
            Keine Einträge in diesem Bereich.
          </div>
        ) : (
          <div className="space-y-4">
            {visibleItems.map((item) => {
              const st = STATUS_LABELS[item.status] || STATUS_LABELS.LOST;
              return (
                <div key={item.id} className="bg-white border border-[#DCE3E9] rounded-md p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded border ${st.badge}`}>
                        {!item.approved ? `In Prüfung (${st.label})` : st.label}
                      </span>
                      <h2 className="font-bold text-base text-[#173653]">{item.title}</h2>
                      <p className="text-xs text-[#526477]">
                        {item.category} • {item.location} {item.room ? `(${item.room})` : ""}
                      </p>
                      {item.description && <p className="text-xs text-[#344054] pt-1">{item.description}</p>}
                      {item.internalNote && (
                        <p className="text-xs bg-[#F3F5F7] border border-[#DCE3E9] rounded p-2 mt-2">
                          <strong>Interner Übergabe-Vermerk:</strong> {item.internalNote}
                        </p>
                      )}
                    </div>
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-20 w-20 rounded border border-[#DCE3E9] object-cover shrink-0"
                      />
                    )}
                  </div>

                  {/* Aktionen */}
                  <div className="pt-3 border-t border-[#DCE3E9] flex flex-wrap items-center gap-2">
                    {activeTab === "pending" && (
                      <>
                        <form action={approveItem}>
                          <input type="hidden" name="id" value={item.id} />
                          <button
                            type="submit"
                            className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded cursor-pointer"
                          >
                            ✓ Freigeben (Veröffentlichen)
                          </button>
                        </form>
                        <form action={deleteItem}>
                          <input type="hidden" name="id" value={item.id} />
                          <button
                            type="submit"
                            className="text-xs font-semibold bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded cursor-pointer"
                          >
                            Ablehnen / Löschen
                          </button>
                        </form>
                      </>
                    )}

                    {activeTab === "active" && (
                      <form action={archiveItem} className="w-full flex flex-col sm:flex-row gap-2">
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          type="text"
                          name="internalNote"
                          defaultValue={item.internalNote ?? ""}
                          placeholder="Optionaler interner Übergabe-Vermerk (nur fiktive Testdaten)"
                          className="flex-1 rounded border border-[#DCE3E9] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="submit"
                          name="status"
                          value="RETURNED"
                          className="text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded cursor-pointer"
                        >
                          Als „Abgeholt“ archivieren
                        </button>
                        <button
                          type="submit"
                          name="status"
                          value="ARCHIVED"
                          className="text-xs font-semibold bg-slate-600 hover:bg-slate-700 text-white px-3 py-1.5 rounded cursor-pointer"
                        >
                          Schließen &amp; Archivieren
                        </button>
                      </form>
                    )}

                    {activeTab === "archive" && (
                      <>
                        <form action={archiveItem}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="status" value="FOUND" />
                          <button
                            type="submit"
                            className="text-xs font-semibold bg-[#F3F5F7] hover:bg-[#DCE3E9] text-[#173653] px-3 py-1.5 rounded border border-[#DCE3E9] cursor-pointer"
                          >
                            ↺ Wieder aktivieren
                          </button>
                        </form>
                        <form action={deleteItem}>
                          <input type="hidden" name="id" value={item.id} />
                          <button
                            type="submit"
                            className="text-xs font-semibold text-red-700 hover:underline px-2 py-1.5 cursor-pointer"
                          >
                            Endgültig löschen
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}