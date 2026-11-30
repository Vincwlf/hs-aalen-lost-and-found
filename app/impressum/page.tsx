import Link from "next/link";

export default function ImpressumPage() {
  return (
    <div className="min-h-screen bg-[#F3F5F7] text-[#344054] py-12 px-4 sm:px-6">
      <main className="max-w-3xl mx-auto bg-white border border-[#DCE3E9] rounded-md p-6 sm:p-10 space-y-8 shadow-[0_1px_3px_rgba(23,54,83,0.04)]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173653] hover:underline"
        >
          ← Zurück zur Übersicht
        </Link>

        <div className="space-y-2 border-b border-[#DCE3E9] pb-5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#526477]">
            Rechtliche Hinweise & Evaluation
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#173653]">
            Projekt-Hinweis, Impressum & Datenschutz
          </h1>
        </div>

        <section className="space-y-2 bg-amber-50 border border-amber-200 p-5 rounded-md">
          <h2 className="text-base font-bold text-amber-950">
            1. Hinweis zum Projektstatus (Kein offizielles Hochschulangebot)
          </h2>
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
            Diese Webanwendung ist ein nicht-kommerzieller studentischer Prototyp
            im Rahmen einer Lehrveranstaltung / Studienarbeit und{" "}
            <strong>kein offizielles Angebot der Hochschule Aalen</strong>. Es
            besteht keine organisatorische oder technische Anbindung an das
            Hochschulnetz oder den realen Studierendenservice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#173653]">
            2. Verantwortliche Projektgruppe & Kontakt
          </h2>
          <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">
            Studentische Projektgruppe im Rahmen einer Lehrveranstaltung an der
            Hochschule Aalen – Technik und Wirtschaft.
            <br />
            Kontakt im Rahmen dieser Evaluation erfolgt über die begleitende
            Umfrage oder die Hochschul-E-Mail-Adresse der Projektbeteiligten.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#173653]">
            3. Datenschutz & Umgang mit Testdaten (DSGVO)
          </h2>
          <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">
            Diese Anwendung dient ausschließlich der Evaluation im Rahmen einer
            studentischen Umfrage. Bitte geben Sie bei der Erstellung von
            Meldungen <strong>ausschließlich fiktive Testdaten</strong> (z. B.
            „Max Mustermann“, „test@example.com“) ein und laden Sie keine
            echten personenbezogenen Daten, Ausweisdokumente oder Fotos von
            Personen hoch.
          </p>
          <p className="text-xs sm:text-sm text-[#344054] leading-relaxed">
            Eingegebene Testdaten werden technisch auf Servern von Vercel und
            Neon (PostgreSQL) gespeichert, nicht an Dritte weitergegeben und
            nach Abschluss der Lehrveranstaltung vollständig gelöscht.
          </p>
        </section>
      </main>
    </div>
  );
}