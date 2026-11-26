export interface Activity {
  id: string;
  name: string;
  month: string; // "YYYY-MM"
  createdAt: number;
}

export interface DailyLog {
  activityId: string;
  date: string; // "YYYY-MM-DD"
  done: boolean;
}

export interface Target {
  id: string;
  description: string;
  createdAt: number;
}

export interface Countdown {
  id: string;
  title: string;
  date: string; // "YYYY-MM-DD"
  createdAt: number;
}
