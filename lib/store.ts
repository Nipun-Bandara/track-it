// All data lives on the device in localStorage. No server, no account.
import type { Activity, Countdown, DailyLog, Target } from "./types";

const STORAGE_KEY = "track-it:data";

interface Data {
  version: 1;
  activities: Activity[];
  logs: DailyLog[]; // only "done" entries are stored
  targets: Target[];
  countdowns: Countdown[];
}

const empty = (): Data => ({
  version: 1,
  activities: [],
  logs: [],
  targets: [],
  countdowns: [],
});

function read(): Data {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw);
    return { ...empty(), ...parsed };
  } catch {
    return empty();
  }
}

function write(data: Data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

// ---------- Activities ----------

export function getActivities(month: string): Activity[] {
  return read()
    .activities.filter((a) => a.month === month)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function addActivity(name: string, month: string): Activity {
  const data = read();
  const activity: Activity = { id: newId(), name, month, createdAt: Date.now() };
  data.activities.push(activity);
  write(data);
  return activity;
}

export function renameActivity(id: string, name: string): Activity | undefined {
  const data = read();
  const activity = data.activities.find((a) => a.id === id);
  if (!activity) return undefined;
  activity.name = name;
  write(data);
  return activity;
}

export function deleteActivity(id: string) {
  const data = read();
  data.activities = data.activities.filter((a) => a.id !== id);
  data.logs = data.logs.filter((l) => l.activityId !== id);
  write(data);
}

/** Copies activity names from one month into another, skipping duplicates. */
export function copyActivities(fromMonth: string, toMonth: string): number {
  const data = read();
  const source = data.activities
    .filter((a) => a.month === fromMonth)
    .sort((a, b) => a.createdAt - b.createdAt);
  const existing = new Set(
    data.activities.filter((a) => a.month === toMonth).map((a) => a.name),
  );
  const now = Date.now();
  const copies = source
    .filter((a) => !existing.has(a.name))
    .map((a, i) => ({ id: newId(), name: a.name, month: toMonth, createdAt: now + i }));
  data.activities.push(...copies);
  write(data);
  return copies.length;
}

// ---------- Logs ----------

export function getLogs(month: string): DailyLog[] {
  return read().logs.filter((l) => l.date.startsWith(`${month}-`));
}

export function setLog(activityId: string, date: string, done: boolean) {
  const data = read();
  data.logs = data.logs.filter(
    (l) => !(l.activityId === activityId && l.date === date),
  );
  if (done) data.logs.push({ activityId, date, done: true });
  write(data);
}

// ---------- Targets ----------

export function getTargets(): Target[] {
  return read().targets.sort((a, b) => a.createdAt - b.createdAt);
}

export function addTarget(description: string): Target {
  const data = read();
  const target: Target = { id: newId(), description, createdAt: Date.now() };
  data.targets.push(target);
  write(data);
  return target;
}

export function updateTarget(id: string, description: string): Target | undefined {
  const data = read();
  const target = data.targets.find((t) => t.id === id);
  if (!target) return undefined;
  target.description = description;
  write(data);
  return target;
}

export function deleteTarget(id: string) {
  const data = read();
  data.targets = data.targets.filter((t) => t.id !== id);
  write(data);
}

// ---------- Countdowns ----------

export function getCountdowns(): Countdown[] {
  return read().countdowns;
}

export function addCountdown(title: string, date: string): Countdown {
  const data = read();
  const countdown: Countdown = { id: newId(), title, date, createdAt: Date.now() };
  data.countdowns.push(countdown);
  write(data);
  return countdown;
}

export function updateCountdown(
  id: string,
  title: string,
  date: string,
): Countdown | undefined {
  const data = read();
  const countdown = data.countdowns.find((c) => c.id === id);
  if (!countdown) return undefined;
  countdown.title = title;
  countdown.date = date;
  write(data);
  return countdown;
}

export function deleteCountdown(id: string) {
  const data = read();
  data.countdowns = data.countdowns.filter((c) => c.id !== id);
  write(data);
}

// ---------- Backup ----------

export function exportData(): string {
  return JSON.stringify(read(), null, 2);
}

export function importData(json: string) {
  const parsed = JSON.parse(json);
  if (
    !parsed ||
    !Array.isArray(parsed.activities) ||
    !Array.isArray(parsed.logs) ||
    !Array.isArray(parsed.targets) ||
    (parsed.countdowns !== undefined && !Array.isArray(parsed.countdowns))
  ) {
    throw new Error("This file is not a Track It backup.");
  }
  write({ ...empty(), ...parsed, version: 1 });
}
