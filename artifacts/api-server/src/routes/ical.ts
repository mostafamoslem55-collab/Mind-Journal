import { Router } from "express";
import { db, doctorAvailabilityTable, doctorsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// Day of week: 0=Monday…6=Sunday
const DAY_NAMES = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

function pad(n: number) { return String(n).padStart(2, "0"); }

function icalDate(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}

router.get("/doctors/:id/ical", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, id));
  if (!doctor) { res.status(404).json({ error: "Doctor not found" }); return; }

  const slots = await db.select().from(doctorAvailabilityTable).where(eq(doctorAvailabilityTable.doctorId, id));

  // Build VEVENT entries — one recurring weekly event per availability slot
  const now = new Date();
  const uid_base = `pimedic-doc${id}`;

  const events = slots.map((slot, i) => {
    // Find the next occurrence of this day of week
    const jsDay = (slot.dayOfWeek + 1) % 7; // convert 0=Mon to JS 0=Sun
    const target = new Date(now);
    const diff = (jsDay - target.getDay() + 7) % 7;
    target.setDate(target.getDate() + (diff === 0 ? 0 : diff));

    const [startH, startM] = (slot.startTime as string).split(":").map(Number);
    const [endH, endM] = (slot.endTime as string).split(":").map(Number);

    const dtStart = new Date(target);
    dtStart.setHours(startH!, startM!, 0, 0);
    const dtEnd = new Date(target);
    dtEnd.setHours(endH!, endM!, 0, 0);

    const byday = DAY_NAMES[slot.dayOfWeek] ?? "MO";

    return [
      "BEGIN:VEVENT",
      `UID:${uid_base}-slot${i}@pimedic.app`,
      `DTSTAMP:${icalDate(now)}`,
      `DTSTART:${icalDate(dtStart)}`,
      `DTEND:${icalDate(dtEnd)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${byday}`,
      `SUMMARY:Dr. ${doctor.name} — Available`,
      `DESCRIPTION:Availability slot for ${doctor.name} (${doctor.specialty})`,
      "END:VEVENT",
    ].join("\r\n");
  });

  const cal = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PiMedic//Doctor Availability//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:Dr. ${doctor.name} Availability`,
    "X-WR-TIMEZONE:UTC",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");

  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="dr-${doctor.id}-availability.ics"`);
  res.send(cal);
});

export default router;
