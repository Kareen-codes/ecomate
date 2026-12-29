import "server-only";
import { config } from "@/server/config";
import { AppError } from "@/server/lib/AppError";

const MILLISECONDS_PER_DAY = 86_400_000;

type CalendarDate = Readonly<{ year: number; month: number; day: number }>;

function parseCalendarDate(value: string): CalendarDate {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new AppError("INTERNAL_ERROR");
  }

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() + 1 !== month ||
    parsed.getUTCDate() !== day
  ) {
    throw new AppError("INTERNAL_ERROR");
  }

  return { year, month, day };
}

function calendarDateAt(date: Date, timeZone: string): CalendarDate {
  if (!Number.isFinite(date.getTime())) {
    throw new AppError("VALIDATION_ERROR");
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find(({ type }) => type === "year")?.value),
    month: Number(parts.find(({ type }) => type === "month")?.value),
    day: Number(parts.find(({ type }) => type === "day")?.value),
  };
}

function dateOrdinal({ year, month, day }: CalendarDate): number {
  return Date.UTC(year, month - 1, day);
}

export function getStudyWeekIndex(
  studyStart: string,
  now = new Date(),
  cadenceDays: number = config.PERSONAL_CHALLENGE_CADENCE_DAYS,
): number {
  if (!Number.isSafeInteger(cadenceDays) || cadenceDays <= 0) {
    throw new AppError("INTERNAL_ERROR");
  }

  const elapsedDays = Math.floor(
    (dateOrdinal(calendarDateAt(now, config.TIMEZONE)) - dateOrdinal(parseCalendarDate(studyStart))) /
      MILLISECONDS_PER_DAY,
  );

  return Math.max(0, Math.floor(elapsedDays / cadenceDays));
}