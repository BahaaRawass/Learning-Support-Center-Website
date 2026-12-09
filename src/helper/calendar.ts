import type { TimeSlot, User, Weekday } from "@/types/users";
import type { EventSourceInput } from "@fullcalendar/react";
import { Temporal } from "temporal-polyfill";

const WEEKDAY_NUMBERS: Record<Weekday, number> = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
};

export const WEEKDAY_NAMES: Record<number, Weekday> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
};

/**
 * Validates a date in YYYY-MM-DD format.
 */
function normalizeDate(date: string, name: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`${name} must be in YYYY-MM-DD format.`);
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`${name} is not a valid calendar date.`);
  }

  return date;
}

/**
 * Validates a time and normalizes it to HH:mm:ss.
 * Accepts HH:mm or HH:mm:ss.
 */
function normalizeTime(time: string, name: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(time);

  if (!match) {
    throw new Error(`${name} must be in HH:mm or HH:mm:ss format.`);
  }

  const [, hours, minutes, seconds = "00"] = match;

  return `${hours}:${minutes}:${seconds}`;
}

export function generateAttendanceSessions(
  semesterStart: string,
  semesterEnd: string,
  timeSlots: readonly TimeSlot[],
) {
  const start = Temporal.PlainDate.from(
    normalizeDate(semesterStart, "Semester start"),
  );
  const end = Temporal.PlainDate.from(
    normalizeDate(semesterEnd, "Semester end"),
  );

  if (Temporal.PlainDate.compare(start, end) > 0) {
    throw new Error("Semester start must be before or equal to semester end.");
  }

  const slots = timeSlots.map((slot) => {
    const startTime = normalizeTime(slot.start_time, "Shift start");
    const endTime = normalizeTime(slot.end_time, "Shift end");

    if (startTime >= endTime) {
      throw new Error(
        `Invalid ${slot.weekday} shift: ${startTime} - ${endTime}.`,
      );
    }

    return { weekday: WEEKDAY_NUMBERS[slot.weekday], startTime, endTime };
  });
  slots.sort((a, b) => a.startTime.localeCompare(b.startTime));

  const sessions: { session_begin: string; session_end: string }[] = [];

  for (
    let date = start;
    Temporal.PlainDate.compare(date, end) <= 0;
    date = date.add({ days: 1 })
  ) {
    for (const slot of slots) {
      if (slot.weekday !== date.dayOfWeek) continue;

      sessions.push({
        session_begin: date
          .toZonedDateTime({
            timeZone: "Asia/Beirut",
            plainTime: slot.startTime,
          })
          .toInstant()
          .toString(),
        session_end: date
          .toZonedDateTime({ timeZone: "Asia/Beirut", plainTime: slot.endTime })
          .toInstant()
          .toString(),
      });
    }
  }

  return sessions;
}

export function CreateCalendarEvents(
  users: User[],
  SemisterStart: string,
  SemisterEnd: string,
): EventSourceInput {
  const semesterStart = normalizeDate(SemisterStart, "SemisterStart");
  const semesterEnd = normalizeDate(SemisterEnd, "SemisterEnd");

  if (semesterStart > semesterEnd) {
    throw new Error("SemisterStart must be before or equal to SemisterEnd.");
  }

  const events: EventSourceInput = [];

  for (const user of users) {
    for (const slot of user.time_slots) {
      const startTime = normalizeTime(
        slot.start_time,
        `${user.display_name}'s start_time`,
      );

      const endTime = normalizeTime(
        slot.end_time,
        `${user.display_name}'s end_time`,
      );

      if (startTime >= endTime) {
        throw new Error(
          `Invalid time slot for ${user.display_name}: ${startTime} - ${endTime}.`,
        );
      }

      events.push({
        id: `${user.id}-${slot.weekday}-${startTime}`,
        title: user.display_name,
        daysOfWeek: [WEEKDAY_NUMBERS[slot.weekday]],
        startTime,
        endTime,
        startRecur: semesterStart,
        // FullCalendar's endRecur is exclusive.
        // Add one day so events can occur on SemisterEnd itself.
        endRecur: (() => {
          const date = new Date(`${semesterEnd}T00:00:00Z`);
          date.setUTCDate(date.getUTCDate() + 1);
          return date.toISOString().slice(0, 10);
        })(),
        color: "#8b5cf6", // Violet background/accent
        contrastColor: "#ffffff", // Contrasting foreground
        extendedProps: { userId: user.id },
      });
    }
  }

  return events;
}
