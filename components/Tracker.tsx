"use client";

import { useState } from "react";
import { format, parseISO, subMonths } from "date-fns";
import toast from "react-hot-toast";
import { BarChart3, CalendarCheck, Hourglass, Target as TargetIcon } from "lucide-react";

import MonthSelector from "@/components/MonthSelector";
import ActivityManager from "@/components/ActivityManager";
import DailyChecklist from "@/components/DailyChecklist";
import ProgressCharts from "@/components/ProgressCharts";
import Targets from "@/components/Targets";
import Countdowns from "@/components/Countdowns";

import * as store from "@/lib/store";
import type { Activity, DailyLog } from "@/lib/types";

const TABS = [
  { id: "habits", label: "Habits", icon: CalendarCheck },
  { id: "progress", label: "Progress", icon: BarChart3 },
  { id: "targets", label: "Targets", icon: TargetIcon },
  { id: "countdowns", label: "Countdowns", icon: Hourglass },
] as const;

type TabId = (typeof TABS)[number]["id"];
const TAB_KEY = "track-it:tab";

function initialTab(): TabId {
  try {
    const saved = localStorage.getItem(TAB_KEY);
    if (TABS.some((t) => t.id === saved)) return saved as TabId;
  } catch {}
  return "habits";
}

/** Client-only: reads straight from on-device storage. */
export default function Tracker() {
  const [tab, setTab] = useState<TabId>(initialTab);
  const [currentMonth, setCurrentMonth] = useState(() =>
    format(new Date(), "yyyy-MM"),
  );
  const [activities, setActivities] = useState<Activity[]>(() =>
    store.getActivities(currentMonth),
  );
  const [logs, setLogs] = useState<DailyLog[]>(() => store.getLogs(currentMonth));

  const selectTab = (id: TabId) => {
    setTab(id);
    window.scrollTo({ top: 0 });
    try {
      localStorage.setItem(TAB_KEY, id);
    } catch {}
  };

  const loadMonth = (month: string) => {
    setCurrentMonth(month);
    setActivities(store.getActivities(month));
    setLogs(store.getLogs(month));
  };

  const handleAddActivity = (name: string) => {
    const activity = store.addActivity(name, currentMonth);
    setActivities((prev) => [...prev, activity]);
    toast.success("Activity added");
  };

  const handleDeleteActivity = (id: string) => {
    store.deleteActivity(id);
    setActivities((prev) => prev.filter((a) => a.id !== id));
    setLogs((prev) => prev.filter((l) => l.activityId !== id));
    toast.success("Activity deleted");
  };

  const handleEditActivity = (id: string, newName: string) => {
    const updated = store.renameActivity(id, newName);
    if (!updated) return;
    setActivities((prev) => prev.map((a) => (a.id === id ? updated : a)));
    toast.success("Activity updated");
  };

  const handleToggleTick = (activityId: string, date: string, done: boolean) => {
    store.setLog(activityId, date, done);
    setLogs((prev) => {
      const rest = prev.filter(
        (l) => !(l.activityId === activityId && l.date === date),
      );
      return done ? [...rest, { activityId, date, done }] : rest;
    });
  };

  const handleCopyPrevious = () => {
    const prevMonth = format(subMonths(parseISO(`${currentMonth}-01`), 1), "yyyy-MM");
    const count = store.copyActivities(prevMonth, currentMonth);
    if (count > 0) {
      toast.success(`Copied ${count} activit${count === 1 ? "y" : "ies"}`);
      loadMonth(currentMonth);
    } else {
      toast("No activities to copy from last month");
    }
  };

  return (
    <>
      {/* Bottom tab bar on phones, a bar under the header on larger screens. */}
      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-borderPrimary bg-backgroundSecondary/90 backdrop-blur-lg pb-[env(safe-area-inset-bottom)] sm:static sm:z-auto sm:rounded-xl sm:border sm:bg-backgroundSecondary/60 sm:backdrop-blur-none sm:pb-0 sm:p-1"
      >
        <div className="grid grid-cols-4 max-w-7xl mx-auto">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 pt-2 pb-1.5 sm:py-2 text-[11px] sm:text-sm font-medium sm:rounded-lg transition-colors ${
                  active
                    ? "text-primary sm:bg-hoverPrimary"
                    : "text-textSecondary hover:text-textPrimary"
                }`}
              >
                <Icon className="w-6 h-6 sm:w-4 sm:h-4" strokeWidth={active ? 2.4 : 2} />
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      {tab === "habits" && (
        // On phones: month, checklist, then the activity list. On large screens: two columns.
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="contents lg:block lg:col-span-1 lg:space-y-6">
            <div className="order-1">
              <MonthSelector
                currentMonth={currentMonth}
                onMonthChange={loadMonth}
                onCopyPrevious={handleCopyPrevious}
                showCopyButton={activities.length === 0}
              />
            </div>
            <div className="order-3">
              <ActivityManager
                activities={activities}
                onAddActivity={handleAddActivity}
                onDeleteActivity={handleDeleteActivity}
                onEditActivity={handleEditActivity}
              />
            </div>
          </div>
          <div className="order-2 lg:col-span-3">
            <DailyChecklist
              activities={activities}
              logs={logs}
              currentMonth={currentMonth}
              onToggleTick={handleToggleTick}
            />
          </div>
        </div>
      )}

      {tab === "progress" && (
        <div className="space-y-4 sm:space-y-6">
          <div className="sm:max-w-sm">
            <MonthSelector currentMonth={currentMonth} onMonthChange={loadMonth} />
          </div>
          <ProgressCharts activities={activities} logs={logs} currentMonth={currentMonth} />
        </div>
      )}

      {tab === "targets" && <Targets />}

      {tab === "countdowns" && <Countdowns />}
    </>
  );
}
