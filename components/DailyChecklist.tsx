"use client";

import { useMemo, useEffect, useRef } from "react";
import { getDaysInMonth, parseISO, format } from "date-fns";
import { Check } from "lucide-react";
import type { Activity, DailyLog } from "@/lib/types";

interface DailyChecklistProps {
  activities: Activity[];
  logs: DailyLog[];
  currentMonth: string; // "YYYY-MM"
  onToggleTick: (activityId: string, date: string, done: boolean) => void;
}

export default function DailyChecklist({
  activities,
  logs,
  currentMonth,
  onToggleTick,
}: DailyChecklistProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const stickyHeaderRef = useRef<HTMLTableCellElement>(null);
  const todayRef = useRef<HTMLTableCellElement>(null);

  const daysArray = useMemo(() => {
    const count = getDaysInMonth(parseISO(`${currentMonth}-01`));
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [currentMonth]);

  const isCurrentMonth = currentMonth === format(new Date(), "yyyy-MM");
  const today = new Date().getDate();

  const doneSet = useMemo(
    () => new Set(logs.filter((l) => l.done).map((l) => `${l.activityId}|${l.date}`)),
    [logs],
  );

  const dateFor = (day: number) => `${currentMonth}-${day.toString().padStart(2, "0")}`;

  // Scroll so today's column sits just right of the frozen "Activity" column.
  useEffect(() => {
    const container = scrollContainerRef.current;
    const todayCell = todayRef.current;
    if (!isCurrentMonth || !container || !todayCell) return;
    const frozenWidth = stickyHeaderRef.current?.offsetWidth ?? 0;
    container.scrollTo({
      left: Math.max(0, todayCell.offsetLeft - frozenWidth - 8),
      behavior: "smooth",
    });
  }, [activities.length, currentMonth, isCurrentMonth]);

  if (activities.length === 0) {
    return (
      <div className="bg-backgroundSecondary/60 border border-borderPrimary p-6 rounded-xl flex items-center justify-center min-h-[160px] sm:min-h-[300px]">
        <p className="text-textSecondary text-center text-sm sm:text-base">
          Add some activities to start tracking.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-backgroundSecondary/60 border border-borderPrimary rounded-xl overflow-hidden">
      <div className="overflow-x-auto overscroll-x-contain relative" ref={scrollContainerRef}>
        <table className="w-full text-sm text-left border-collapse">
          <thead className="text-xs uppercase text-textSecondary">
            <tr>
              <th
                ref={stickyHeaderRef}
                scope="col"
                className="px-3 sm:px-6 py-3 sm:py-4 font-semibold sticky left-0 z-20 bg-backgroundSecondary border-r border-borderPrimary"
              >
                Activity
              </th>
              {daysArray.map((day) => {
                const isToday = isCurrentMonth && day === today;
                return (
                  <th
                    key={day}
                    ref={isToday ? todayRef : null}
                    scope="col"
                    className={`px-1 sm:px-2 py-3 sm:py-4 text-center min-w-10 font-medium border border-borderPrimary ${isToday ? "text-green-500 bg-primary/10" : ""}`}
                  >
                    {day}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-borderPrimary">
            {activities.map((activity) => (
              <tr key={activity.id} className="hover:bg-hoverPrimary transition-colors">
                <th
                  scope="row"
                  className="px-3 sm:px-6 py-3 sm:py-4 font-medium text-textPrimary whitespace-nowrap sticky left-0 z-10 bg-backgroundSecondary border-r border-borderPrimary truncate max-w-28 sm:max-w-[200px]"
                  title={activity.name}
                >
                  {activity.name}
                </th>
                {daysArray.map((day) => {
                  const date = dateFor(day);
                  const done = doneSet.has(`${activity.id}|${date}`);
                  return (
                    <td key={day} className="px-1 sm:px-2 py-2 sm:py-3 text-center border-l border-borderPrimary">
                      <button
                        onClick={() => onToggleTick(activity.id, date, !done)}
                        className={`w-8 h-8 sm:w-7 sm:h-7 mx-auto rounded flex items-center justify-center transition-all active:scale-90 ${
                          done
                            ? "bg-primary/20 text-primary border border-primary/30"
                            : "bg-background border border-borderPrimary text-transparent hover:bg-hoverPrimary"
                        }`}
                        aria-label={`Mark ${activity.name} on day ${day} as ${done ? "undone" : "done"}`}
                      >
                        <Check className={`w-4 h-4 ${done ? "opacity-100" : "opacity-0"} transition-opacity`} />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
