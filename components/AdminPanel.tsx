"use client";

import React, { useState } from "react";
import { LostFoundItem, ItemStatus, STATUS_CONFIG } from "@/types/item";

interface AdminPanelProps {
  items: LostFoundItem[];
  onUpdateStatus: (id: string, status: ItemStatus, internalNote?: string) => void;
  onDelete: (id: string) => void;
}

export function AdminPanel({
  items,
  onUpdateStatus,
  onDelete,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"pending" | "open" | "archive">("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const pendingItems = items.filter((i) => i.status === "pending_review");
  const openItems = items.filter((i) => i.status === "open");
  const archivedItems = items.filter(
    (i) => i.status === "returned" || i.status === "archived"
  );

  const visibleItems =
    activeTab === "pending"
      ? pendingItems
      : activeTab === "open"
      ? openItems
      : archivedItems;

  return (
    <div className="space-y-4">
      {/* Tabs für saubere Trennung */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab("pending")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            activeTab === "pending" ? "bg-amber-600 text-white" : "bg-slate-100"
          }`}
        >
          Zur Freigabe ({pendingItems.length})
        </button>
        <button
          onClick={() => setActiveTab("open")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            activeTab === "open" ? "bg-emerald-600 text-white" : "bg-slate-100"
          }`}
        >
          Aktiv öffentlich ({openItems.length})
        </button>
        <button
          onClick={() => setActiveTab("archive")}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            activeTab === "archive" ? "bg-slate-800 text-white" : "bg-slate-100"
          }`}
        >
          Hintergrund-Archiv ({archivedItems.length})
        </button>
      </div>

      {/* Liste */}
      {visibleItems.length === 0 ? (
        <p className="text-sm text-slate-500">Keine Einträge in diesem Bereich.</p>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((item) => {
            const cfg = STATUS_CONFIG[item.status];
            return (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${cfg.badgeClass}`}
                    >
                      {cfg.label}
                    </span>
                    <h3 className="mt-1 font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600">{item.description}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Ort: {item.location} | Datum: {item.date}
                    </p>
                  </div>

                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-16 w-16 rounded object-cover border"
                    />
                  )}
                </div>

                {/* Optionaler interner Übergabe-Vermerk (nur im Admin sichtbar) */}
                {activeTab === "open" && (
                  <div className="mt-3">
                    <input
                      type="text"
                      placeholder="Optionaler interner Übergabe-Vermerk (nur fiktive Testdaten, nicht öffentlich)"
                      value={notes[item.id] ?? item.internalHandoverNote ?? ""}
                      onChange={(e) =>
                        setNotes({ ...notes, [item.id]: e.target.value })
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                )}

                {activeTab === "archive" && item.internalHandoverNote && (
                  <p className="mt-2 rounded bg-slate-50 p-2 text-xs text-slate-600">
                    <strong>Interner Vermerk:</strong> {item.internalHandoverNote}
                  </p>
                )}

                {/* Aktionen je nach Tab */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {activeTab === "pending" && (
                    <>
                      <button
                        onClick={() => onUpdateStatus(item.id, "open")}
                        className="rounded bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        Freigeben (Veröffentlichen)
                      </button>
                      <button
                        onClick={() => onDelete(item.id)}
                        className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Ablehnen / Löschen
                      </button>
                    </>
                  )}

                  {activeTab === "open" && (
                    <>
                      <button
                        onClick={() =>
                          onUpdateStatus(item.id, "returned", notes[item.id])
                        }
                        className="rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                      >
                        Als „Abgeholt / Zurückgegeben“ archivieren
                      </button>
                      <button
                        onClick={() =>
                          onUpdateStatus(item.id, "archived", notes[item.id])
                        }
                        className="rounded bg-slate-600 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700"
                      >
                        Schließen &amp; Archivieren
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}