export type ItemStatus =
  | "pending_review"   // Neu eingereicht -> wartet auf Admin-Freigabe (Quality Gate)
  | "open"             // Freigegeben & öffentlich in der aktiven Suche sichtbar
  | "returned"         // Abgeholt / Zurückgegeben -> landet im Hintergrund-Archiv
  | "archived";        // Geschlossen / Abgelaufen -> landet im Hintergrund-Archiv

export interface LostFoundItem {
  id: string;
  type: "lost" | "found";
  title: string;
  description: string;
  location: string;
  date: string;
  status: ItemStatus;
  imageUrl?: string;             // Optionales Bild (Base64 oder Storage-URL)
  internalHandoverNote?: string; // Optionaler interner Admin-Vermerk (nie öffentlich anzeigen!)
}

export const STATUS_CONFIG: Record<
  ItemStatus,
  { label: string; description: string; badgeClass: string }
> = {
  pending_review: {
    label: "In Prüfung",
    description: "Wartet auf Admin-Freigabe (Quality Gate).",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
  },
  open: {
    label: "Aktiv / Offen",
    description: "Öffentlich sichtbar und noch nicht zugeordnet.",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
  },
  returned: {
    label: "Abgeholt / Zurückgegeben",
    description: "Erfolgreich gematcht und übergeben (archiviert).",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-300",
  },
  archived: {
    label: "Geschlossen / Archiviert",
    description: "Fall abgeschlossen und aus der aktiven Suche entfernt.",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
  },
};