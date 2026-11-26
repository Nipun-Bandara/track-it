"use client";

import { useState } from "react";
import { format, parseISO, subMonths } from "date-fns";
import toast from "react-hot-toast";

import MonthSelector from "@/components/MonthSelector";
import ActivityManager from "@/components/ActivityManager";
import DailyChecklist from "@/components/DailyChecklist";
import ProgressCharts from "@/components/ProgressCharts";
import Targets from "@/components/Targets";

import * as store from "@/lib/store";
import type { Activity, DailyLog } from "@/lib/types";

/** Client-only: reads straight from on-device storage. */
export default function Tracker() {
  const [currentMonth, setCurrentMonth] = useState(() =>
    format(new Date(), "yyyy-MM"),
  );
  const [activities, setActivities] = useState<Activity[]>(() =>
    store.getActivities(currentMonth),
  );
  const [logs, setLogs] = useState<DailyLog[]>(() => store.getLogs(currentMonth));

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
      <Targets />

      {/* On phones the sections stack in a daily-use order; on large screens they sit in two columns. */}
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
          <div className="order-4">
            <ActivityManager
              activities={activities}
              onAddActivity={handleAddActivity}
              onDeleteActivity={handleDeleteActivity}
              onEditActivity={handleEditActivity}
            />
          </div>
        </div>

        <div className="contents lg:block lg:col-span-3 lg:space-y-6">
          <div className="order-2">
            <DailyChecklist
              activities={activities}
              logs={logs}
              currentMonth={currentMonth}
              onToggleTick={handleToggleTick}
            />
          </div>
          <div className="order-3">
            <ProgressCharts
              activities={activities}
              logs={logs}
              currentMonth={currentMonth}
            />
          </div>
        </div>
      </div>
    </>
  );
}
