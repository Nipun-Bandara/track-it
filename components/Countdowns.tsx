"use client";

import { useEffect, useMemo, useState } from "react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import toast from "react-hot-toast";
import { Edit2, Hourglass, Plus, Trash2 } from "lucide-react";
import DeleteConfirmationDialog from "@/components/Model";
import * as store from "@/lib/store";
import type { Countdown } from "@/lib/types";

const inputClass =
  "w-full min-w-0 bg-backgroundSecondary border border-borderPrimary rounded-xl px-4 py-2.5 text-base sm:text-sm text-textPrimary focus:outline-none focus:ring-2 focus:ring-secondary/50 placeholder:text-textSecondary transition-all";

// iOS Safari collapses an empty date input, so it gets a fixed height and block display.
const dateInputClass = `${inputClass} block appearance-none min-h-11 text-left`;

const todayStr = () => format(new Date(), "yyyy-MM-dd");

function daysLeft(date: string) {
  return differenceInCalendarDays(parseISO(date), new Date());
}

function describe(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return days > 0 ? `${days} days left` : `${-days} days ago`;
}

export default function Countdowns() {
  const [countdowns, setCountdowns] = useState<Countdown[]>(() => store.getCountdowns());
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [toDelete, setToDelete] = useState<Countdown | null>(null);
  const [toEdit, setToEdit] = useState<Countdown | null>(null);
  // Re-render when the app comes back to the foreground so "days left" is current after midnight.
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") setTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // Upcoming first (soonest at the top), then past ones (most recent first).
  const sorted = useMemo(() => {
    const today = todayStr();
    const upcoming = countdowns.filter((c) => c.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    const past = countdowns.filter((c) => c.date < today).sort((a, b) => b.date.localeCompare(a.date));
    return [...upcoming, ...past];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- tick: re-sort when the day changes
  }, [countdowns, tick]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    const countdown = store.addCountdown(title.trim(), date);
    setCountdowns((prev) => [...prev, countdown]);
    setTitle("");
    setDate("");
    toast.success("Countdown added");
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="bg-backgroundSecondary/60 p-4 sm:p-6 rounded-2xl border border-borderPrimary space-y-4">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2">
          <Hourglass className="w-5 h-5 text-primary" />
          New countdown
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-[1fr_200px_auto] gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title, e.g. Final exam"
            maxLength={60}
            enterKeyHint="next"
            className={inputClass}
            aria-label="Countdown title"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={dateInputClass}
            aria-label="Countdown date"
          />
          <button
            type="submit"
            disabled={!title.trim() || !date}
            className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-11 bg-primary text-white hover:bg-primary/90 disabled:bg-hoverPrimary disabled:text-textSecondary font-medium rounded-xl text-sm"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </form>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-backgroundSecondary/60 border border-borderPrimary p-8 rounded-2xl flex flex-col items-center justify-center text-textSecondary text-center">
          <Hourglass className="w-10 h-10 mb-3 opacity-30" />
          <p className="text-sm">No countdowns yet. Add a title and a date above.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {sorted.map((c) => {
            const days = daysLeft(c.date);
            const isPast = days < 0;
            return (
              <li
                key={c.id}
                className={`group relative bg-backgroundSecondary/60 border border-borderPrimary rounded-2xl p-4 sm:p-5 ${isPast ? "opacity-60" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-textPrimary break-words">{c.title}</h3>
                    <p className="text-xs text-textSecondary mt-0.5">
                      {format(parseISO(c.date), "EEE, d MMM yyyy")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 -mr-2 -mt-2 transition-opacity hover-reveal">
                    <button
                      onClick={() => setToEdit(c)}
                      className="p-2 text-textSecondary hover:text-secondary hover:bg-secondary/10 rounded-md"
                      aria-label="Edit countdown"
                      title="Edit countdown"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setToDelete(c)}
                      className="p-2 text-textSecondary hover:text-red-500 hover:bg-red-500/10 rounded-md"
                      aria-label="Delete countdown"
                      title="Delete countdown"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  {Math.abs(days) > 1 ? (
                    <>
                      <span className={`text-4xl sm:text-5xl font-bold tabular-nums ${isPast ? "text-textSecondary" : "text-primary"}`}>
                        {Math.abs(days)}
                      </span>
                      <span className="text-sm text-textSecondary">
                        {isPast ? "days ago" : "days left"}
                      </span>
                    </>
                  ) : (
                    <span className={`text-3xl sm:text-4xl font-bold ${isPast ? "text-textSecondary" : "text-primary"}`}>
                      {describe(days)}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <DeleteConfirmationDialog
        open={toDelete !== null}
        itemName={toDelete?.title ?? "this countdown"}
        itemLabel="countdown"
        title="Delete countdown"
        confirmLabel="Delete countdown"
        onConfirm={() => {
          if (toDelete) {
            store.deleteCountdown(toDelete.id);
            setCountdowns((prev) => prev.filter((c) => c.id !== toDelete.id));
            toast.success("Countdown deleted");
          }
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      />

      {toEdit && (
        <EditCountdownDialog
          countdown={toEdit}
          onCancel={() => setToEdit(null)}
          onSave={(newTitle, newDate) => {
            const updated = store.updateCountdown(toEdit.id, newTitle, newDate);
            if (updated) {
              setCountdowns((prev) => prev.map((c) => (c.id === updated.id ? { ...updated } : c)));
              toast.success("Countdown updated");
            }
            setToEdit(null);
          }}
        />
      )}
    </div>
  );
}

function EditCountdownDialog({
  countdown,
  onSave,
  onCancel,
}: {
  countdown: Countdown;
  onSave: (title: string, date: string) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(countdown.title);
  const [date, setDate] = useState(countdown.date);
  const valid = title.trim() && date;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Close edit dialog"
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={onCancel}
      />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-countdown-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) onSave(title.trim(), date);
        }}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-borderPrimary bg-backgroundSecondary shadow-2xl shadow-black/40"
      >
        <div className="border-b border-borderPrimary/80 px-6 py-5">
          <h3 id="edit-countdown-title" className="text-lg font-semibold text-textPrimary">
            Edit countdown
          </h3>
        </div>
        <div className="px-6 py-5 space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            className={inputClass}
            aria-label="Countdown title"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={dateInputClass}
            aria-label="Countdown date"
          />
        </div>
        <div className="flex flex-col-reverse gap-3 px-6 py-5 sm:flex-row sm:justify-end border-t border-borderPrimary/80">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex justify-center rounded-lg border border-borderPrimary bg-backgroundSecondary px-4 py-2 text-sm font-medium text-textPrimary hover:bg-hoverPrimary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid}
            className="inline-flex justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:bg-primary/50 disabled:cursor-not-allowed"
          >
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
