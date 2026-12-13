"use client";

import React, { useState } from "react";

const MAX_FILE_SIZE_KB = 700;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ImageUploadField() {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setPreview(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Bitte nur JPG, PNG oder WebP hochladen.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_KB * 1024) {
      setError(`Das Bild darf maximal ${MAX_FILE_SIZE_KB} KB groß sein.`);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2 rounded-md border border-[#DCE3E9] p-4 bg-[#F3F5F7]/60">
      <label className="block text-xs font-semibold text-[#173653]">
        Foto des Gegenstands (optional)
      </label>

      <p className="text-[11px] text-[#526477] leading-relaxed">
        🔒 <strong>Datenschutz- &amp; Prüfhinweis:</strong> Bitte keine Gesichter,
        Namen, Matrikelnummern oder geheime Prüfmerkmale (z. B. Gravuren/Sticker)
        abfotografieren. Neue Meldungen werden vor Veröffentlichung kurz geprüft.
      </p>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="block w-full text-xs text-[#344054] file:mr-3 file:rounded file:border-0 file:bg-[#173653] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#122a40] cursor-pointer"
      />

      {/* Verstecktes Feld, das das Bild automatisch an die Server Action übergibt */}
      <input type="hidden" name="imageUrl" value={preview ?? ""} />

      {error && <p className="text-xs font-medium text-red-600">{error}</p>}

      {preview && (
        <div className="mt-2 flex items-end gap-3">
          <img
            src={preview}
            alt="Vorschau"
            className="h-28 w-auto rounded border border-[#DCE3E9] object-cover"
          />
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
          >
            Bild entfernen
          </button>
        </div>
      )}
    </div>
  );
}