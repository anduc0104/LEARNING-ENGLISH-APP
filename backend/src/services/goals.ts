export const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

export type DayKey = (typeof DAY_KEYS)[number];
export type DailyGoalSchedule = Record<DayKey, number>;

export const DEFAULT_DAILY_GOAL_SCHEDULE: DailyGoalSchedule = {
  sun: 20,
  mon: 20,
  tue: 20,
  wed: 20,
  thu: 20,
  fri: 20,
  sat: 20
};

export const normalizeDailyGoalSchedule = (value: unknown): DailyGoalSchedule => {
  const source = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

  return DAY_KEYS.reduce((schedule, key) => {
    const parsed = Number(source[key]);
    schedule[key] = Number.isFinite(parsed)
      ? Math.max(0, Math.min(200, Math.floor(parsed)))
      : DEFAULT_DAILY_GOAL_SCHEDULE[key];
    return schedule;
  }, {} as DailyGoalSchedule);
};

export const getDayKeyForDate = (date: Date = new Date(), timezone: string = "Asia/Ho_Chi_Minh"): DayKey => {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short"
  }).format(date).toLowerCase();

  return (weekday.slice(0, 3) as DayKey) || "sun";
};

export const getDailyGoalForDate = (
  schedule: DailyGoalSchedule,
  date: Date = new Date(),
  timezone: string = "Asia/Ho_Chi_Minh"
) => schedule[getDayKeyForDate(date, timezone)];
