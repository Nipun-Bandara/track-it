"use client";

import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { Download, HardDrive, Upload } from "lucide-react";
import { exportData, importData } from "@/lib/store";

/** Lets the user save a backup file of their on-device data and restore it. */
export default function BackupMenu({ onImported }: { onImported: () => void }) {
  const [open, setOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const handleExport = async () => {
    setOpen(false);
    const fileName = `track-it-backup-${format(new Date(), "yyyy-MM-dd")}.json`;
    const file = new File([exportData()], fileName, { type: "application/json" });

    // On iPhone the share sheet lets you "Save to Files", iCloud, AirDrop, etc.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "Track It backup" });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }

    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!confirm("Restoring will replace all data currently on this device. Continue?")) {
      return;
    }
    try {
      importData(await file.text());
      onImported();
      toast.success("Backup restored");
    } catch (err) {
      toast.error((err as Error).message || "Could not read that file");
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-11 w-11 sm:h-10 sm:w-10 inline-flex items-center justify-center rounded-full hover:bg-hoverPrimary transition-all active:scale-90"
        aria-label="Backup and restore"
        aria-expanded={open}
      >
        <HardDrive className="w-[18px] h-[18px]" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 z-40 w-56 overflow-hidden rounded-xl border border-borderPrimary bg-backgroundSecondary shadow-xl">
          <button
            type="button"
            onClick={handleExport}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm text-textPrimary hover:bg-hoverPrimary"
          >
            <Download className="w-4 h-4" /> Save backup
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              fileInput.current?.click();
            }}
            className="flex w-full items-center gap-3 px-4 py-3 text-sm text-textPrimary hover:bg-hoverPrimary border-t border-borderPrimary"
          >
            <Upload className="w-4 h-4" /> Restore from backup
          </button>
        </div>
      )}

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
