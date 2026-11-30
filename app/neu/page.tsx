import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import Link from "next/link";
import { CATEGORIES, CAMPUS_LOCATIONS } from "@/lib/constants";

export default async function NewItemPage() {
  await connection();

  const now = new Date();
  const minutes = Math.floor(now.getMinutes() / 15) * 15;
  now.setMinutes(minutes - now.getTimezoneOffset(), 0, 0);
  const defaultDateTime = now.toISOString().slice(0, 16);

  async function createItem(formData: FormData) {
    "use server";

    const status = (formData.get("status") as string) || "LOST";
    const title = formData.get("title") as string;
    const category = formData.get("category") as string;
    const location = formData.get("location") as string;
    const room = (formData.get("room") as string)?.trim() || null;
    const incidentDateRaw = formData.get("incidentDate") as string;
    const description = (formData.get("description") as string)?.trim() || null;
    const secretFeature = (formData.get("secretFeature") as string)?.trim() || null;
    const contact = (formData.get("contact") as string)?.trim() || null;

    const newItem = await prisma.item.create({
      data: {
        status,
        title,
        category,
        location,
        room,
        incidentDate: incidentDateRaw ? new Date(incidentDateRaw) : new Date(),
        description,
        secretFeature,
        contact,
      },
    });

    revalidatePath("/");
    redirect(`/item/${newItem.id}`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F7] text-[#344054]">
      {/* 1. Oberer Campus-Balken (identisch zur Startseite) */}
      <div className="bg-[#173653] text-white text-[11px] px-4 sm:px-6 py-2 border-b border-white/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-wider uppercase">Studentisches Projekt</span>
            <span className="text-white/40">•</span>
            <span className="text-white/80">Digitales Campus-Fundbüro (Prototyp)</span>
          </div>
          <span className="text-white/80 hidden sm:inline">
            Campus Beethovenstraße • Burren • Waldcampus
          </span>
        </div>
      </div>

      {/* 2. Einheitlicher Header mit Lupen-Icon */}
      <header className="bg-white border-b border-[#DCE3E9] sticky top-0 z-30 shadow-[0_1px_2px_rgba(23,54,83,0.03)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="w-10 h-10 bg-[#173653] group-hover:bg-[#122a40] transition-colors text-white flex items-center justify-center rounded shrink-0 shadow-2xs">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="pl-3.5 border-l border-[#DCE3E9]">
              <span className="font-bold text-base tracking-tight text-[#173653] block leading-none">
                Campus Lost & Found
              </span>
              <span className="text-[11px] font-semibold text-[#526477] uppercase tracking-widest block mt-1">
                Digitales Fundbüro (Demo)
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-[#173653] bg-white border border-[#DCE3E9] rounded-md px-3.5 py-2 hover:bg-[#F3F5F7] transition"
          >
            ← Zurück zur Übersicht
          </Link>
        </div>
      </header>

      {/* 3. Formular-Karte */}
      <main className="flex-1 py-10 px-4">
        <div className="max-w-2xl mx-auto bg-white rounded-md shadow-[0_1px_3px_rgba(23,54,83,0.04)] border border-[#DCE3E9] p-6 md:p-8">
          <div className="mb-6 pb-4 border-b border-[#DCE3E9]">
            <p className="text-[11px] font-bold tracking-wider text-[#173653] uppercase mb-1">
              NEUEN TESTFALL ERFASSEN
            </p>
            <h1 className="text-2xl font-bold text-[#173653] mb-1.5">
              Fund- oder Verlustfall melden
            </h1>
            <p className="text-xs text-[#526477]">
              Trage die Details ein. Nach dem Speichern wird sofort ein druckfertiger DIN-A4-Aushang mit QR-Code und Abreißzetteln generiert.
            </p>
          </div>

          <form action={createItem} className="space-y-5">
            {/* Art der Meldung */}
            <div>
              <label className="block text-xs font-semibold text-[#173653] mb-2">
                Art der Meldung *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-center p-3 border border-[#DCE3E9] rounded-md cursor-pointer hover:bg-[#F3F5F7] has-[:checked]:border-[#173653] has-[:checked]:bg-[#173653]/5 has-[:checked]:text-[#173653] has-[:checked]:font-semibold transition text-sm">
                  <input
                    type="radio"
                    name="status"
                    value="FOUND"
                    defaultChecked
                    className="mr-2 accent-[#173653]"
                  />
                  Gefunden
                </label>
                <label className="flex items-center justify-center p-3 border border-[#DCE3E9] rounded-md cursor-pointer hover:bg-[#F3F5F7] has-[:checked]:border-[#173653] has-[:checked]:bg-[#173653]/5 has-[:checked]:text-[#173653] has-[:checked]:font-semibold transition text-sm">
                  <input
                    type="radio"
                    name="status"
                    value="LOST"
                    className="mr-2 accent-[#173653]"
                  />
                  Verloren
                </label>
              </div>
            </div>

            {/* Gegenstand / Bezeichnung */}
            <div>
              <label htmlFor="title" className="block text-xs font-semibold text-[#173653] mb-1">
                Gegenstand / Bezeichnung *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                placeholder="z. B. Schwarzer Regenschirm, ThinkPad-Netzteil, Schlüsselbund"
                className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
              />
            </div>

            {/* Kategorie & Campus / Gebäude */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-xs font-semibold text-[#173653] mb-1">
                  Kategorie *
                </label>
                <select
                  id="category"
                  name="category"
                  required
                  defaultValue=""
                  className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] bg-white focus:border-[#173653] focus:outline-none"
                >
                  <option value="" disabled>
                    Bitte wählen...
                  </option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="location" className="block text-xs font-semibold text-[#173653] mb-1">
                  Campus / Gebäude *
                </label>
                <select
                  id="location"
                  name="location"
                  required
                  defaultValue=""
                  className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] bg-white focus:border-[#173653] focus:outline-none"
                >
                  <option value="" disabled>
                    Gebäude wählen...
                  </option>
                  {CAMPUS_LOCATIONS.map((group) => (
                    <optgroup key={group.group} label={group.group}>
                      {group.items.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            {/* Raum & Zeitpunkt */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="room" className="block text-xs font-semibold text-[#173653] mb-1">
                  Raum oder genaue Stelle
                </label>
                <input
                  type="text"
                  id="room"
                  name="room"
                  placeholder="z. B. Hörsaal 0.01, Bibliothek EG Tisch 4"
                  className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="incidentDate" className="block text-xs font-semibold text-[#173653] mb-1">
                  Zeitpunkt des Verlusts / Funds
                </label>
                <input
                  type="datetime-local"
                  id="incidentDate"
                  name="incidentDate"
                  defaultValue={defaultDateTime}
                  step={900}
                  required
                  className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
                />
              </div>
            </div>

            {/* Kontakt (optional & anonymisiert) */}
            <div>
              <label htmlFor="contact" className="block text-xs font-semibold text-[#173653] mb-1">
                Kontakt (Optional – E-Mail oder Telefon, bleibt geschützt)
              </label>
              <input
                type="text"
                id="contact"
                name="contact"
                placeholder="Optional – z. B. max.mustermann@example.com (bitte nur Testdaten)"
                className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
              />
              <p className="text-[11px] text-[#526477] mt-1">
                🔒 Datenschutz: Dieses Feld ist freiwillig. Eingegebene Kontaktdaten werden nicht öffentlich im Klartext auf der Startseite oder dem Aushang angezeigt.
              </p>
            </div>

            {/* Geheimes Prüfmerkmal */}
            <div>
              <label htmlFor="secretFeature" className="block text-xs font-semibold text-[#173653] mb-1">
                Geheimes Prüfmerkmal (optional, wird nicht öffentlich abgedruckt)
              </label>
              <input
                type="text"
                id="secretFeature"
                name="secretFeature"
                placeholder="z. B. Gravur, Schlüsselanhänger-Farbe, Sperrbildschirm-Motiv"
                className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
              />
            </div>

            {/* Öffentliche Beschreibung */}
            <div>
              <label htmlFor="description" className="block text-xs font-semibold text-[#173653] mb-1">
                Öffentliche Beschreibung
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Besondere Merkmale, Marke, Farbe oder Hinweis zum Abholort (z. B. Infothek)..."
                className="w-full rounded-md border border-[#DCE3E9] px-3.5 py-2 text-sm text-[#344054] focus:border-[#173653] focus:outline-none"
              />
            </div>

            {/* Buttons unten rechts */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#DCE3E9]">
              <Link
                href="/"
                className="px-4 py-2.5 text-xs font-semibold text-[#344054] bg-white border border-[#DCE3E9] rounded-md hover:bg-[#F3F5F7] transition"
              >
                Abbrechen
              </Link>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#173653] hover:bg-[#122a40] rounded-md transition cursor-pointer"
              >
                Meldung speichern & Aushang erstellen
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Dezenter Footer */}
      <footer className="bg-white border-t border-[#DCE3E9] py-6 px-6 text-xs text-[#526477]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>Digitales Campus-Fundbüro • Studentischer Prototyp</span>
          <Link href="/impressum" className="hover:text-[#173653] hover:underline">
            Impressum & Datenschutz
          </Link>
        </div>
      </footer>
    </div>
  );
}