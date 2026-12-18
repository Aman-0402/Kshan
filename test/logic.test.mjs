import assert from "node:assert/strict";
import { test } from "node:test";
import { addShoot, bookingMessage, listTotal, quote, removeShoot, shootFromParam, today } from "../src/logic.js";

const shoot = { id: "w", name: "Wedding", perHour: 3000, minHours: 4, maxHours: 8, photosPerHour: 25 };
const addons = [{ id: "extra", name: "20 more edited photos", price: 600 }, { id: "album", name: "Album", price: 2800 }];

test("quote multiplies hours and adds the chosen add-ons", () => {
  assert.deepEqual(quote(shoot, 5, [], addons), { hours: 5, base: 15000, extra: 0, total: 15000, photos: 125 });
  const q = quote(shoot, 5, ["extra", "album"], addons);
  assert.deepEqual([q.total, q.photos], [18400, 145]);
});

test("hours stay inside the shoot's limits", () => {
  assert.equal(quote(shoot, 1, [], addons).hours, 4);
  assert.equal(quote(shoot, 20, [], addons).hours, 8);
});

test("the booking list does not repeat a shoot and removes by position", () => {
  const a = { id: "w", name: "Wedding", hours: 5, addons: ["album"], addonNames: ["Album"], price: 17800 };
  let list = addShoot(addShoot([], a), a);
  assert.equal(list.length, 1);
  list = addShoot(list, { ...a, hours: 6, price: 20800 });
  assert.equal(listTotal(list), 38600);
  assert.equal(removeShoot(list, 0).length, 1);
});

test("today is formatted for a date field", () => {
  assert.equal(today(new Date(2026, 0, 5)), "2026-01-05");
});

test("a plan can arrive from the address", () => {
  const s = shootFromParam([shoot], addons, "w|6|album,bogus");
  assert.deepEqual([s.hours, s.addons, s.price], [6, ["album"], 20800]);
  assert.equal(shootFromParam([shoot], addons, "x|6|"), null);
  assert.equal(shootFromParam([shoot], addons, null), null);
});

test("booking message", () => {
  const list = [{ id: "w", name: "Wedding", hours: 5, addons: ["album"], addonNames: ["Album"], price: 17800 }];
  assert.equal(
    bookingMessage("Kshan", list, { name: " Riya ", date: "2026-02-14", slot: "Morning" }),
    "Shoot enquiry for Kshan\nName: Riya\nPreferred date: 2026-02-14, morning\n- Wedding, 5 hours, with Album (about Rs 17800)\nGuide total: Rs 17800\nPlease confirm the price and whether the date is free.",
  );
});
