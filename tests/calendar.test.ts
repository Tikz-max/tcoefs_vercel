import { test } from "node:test";
import assert from "node:assert/strict";
import { eventTimes, googleCalendarUrl, toICS } from "../lib/content/calendar.ts";

const base = { slug: "x", kind: "Webinar", title: "Sheep, goats; and range", place: "Online (Zoom)", summary: "S", partners: [], photos: [], video: null, registerUrl: "https://zoom.us/r" };

test("time in WAT becomes UTC, one hour by default", () => {
  const t = eventTimes({ start: "2026-12-14", end: null, time: "2:00 pm WAT" });
  assert.ok(t && !t.allDay);
  assert.equal(t.start.toISOString(), "2026-12-14T13:00:00.000Z");
  assert.equal(t.end.toISOString(), "2026-12-14T14:00:00.000Z");
});

test("time range", () => {
  const t = eventTimes({ start: "2026-12-07", end: null, time: "2:00 pm to 3:30 pm WAT" });
  assert.ok(t && !t.allDay);
  assert.equal(t.end.toISOString(), "2026-12-07T14:30:00.000Z");
});

test("no time: all-day, end exclusive; month only: none", () => {
  assert.deepEqual(eventTimes({ start: "2026-11-04", end: "2026-11-06" }), { allDay: true, start: "20261104", end: "20261107" });
  assert.equal(eventTimes({ start: "2026-10", end: null }), null);
});

test("Google link and ICS content", () => {
  const e = { ...base, start: "2026-12-14", end: null, time: "2:00 pm WAT" };
  assert.match(googleCalendarUrl(e)!, /dates=20261214T130000Z%2F20261214T140000Z/);
  const ics = toICS([e]);
  assert.match(ics, /DTSTART:20261214T130000Z/);
  assert.ok(ics.includes(String.raw`SUMMARY:Sheep\, goats\; and range`));
  assert.ok(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75));
});
