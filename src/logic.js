export const whatsappUrl = (phone, text) =>
  `https://wa.me/${phone ? `91${phone}` : ""}?text=${encodeURIComponent(text)}`;

/** Guide price for one shoot: hours times the hourly rate, plus the chosen add-ons. Hours are kept inside the shoot's limits. */
export function quote(shoot, hours, addonIds, addons) {
  const h = Math.min(shoot.maxHours, Math.max(shoot.minHours, hours));
  const chosen = addons.filter((a) => addonIds.includes(a.id));
  const base = shoot.perHour * h;
  const extra = chosen.reduce((t, a) => t + a.price, 0);
  const more = chosen.some((a) => a.id === "extra") ? 20 : 0;
  return { hours: h, base, extra, total: base + extra, photos: shoot.photosPerHour * h + more };
}

/** Adds a shoot to the booking list. The same shoot with the same hours and add-ons is not added twice. */
export function addShoot(list, item) {
  const key = (s) => [s.id, s.hours, [...s.addons].sort().join(",")].join("|");
  return list.some((s) => key(s) === key(item)) ? list : [...list, item];
}

export const removeShoot = (list, index) => list.filter((_, i) => i !== index);
export const listTotal = (list) => list.reduce((t, s) => t + s.price, 0);

/** Next date that is not in the past, as yyyy-mm-dd, for the date field's minimum. */
export const today = (now = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
};

export const bookingMessage = (place, list, details) =>
  [
    `Shoot enquiry for ${place}`,
    `Name: ${details.name.trim()}`,
    `Preferred date: ${details.date}, ${details.slot.toLowerCase()}`,
    ...list.map((s) => `- ${s.name}, ${s.hours} ${s.hours === 1 ? "hour" : "hours"}${s.addons.length ? `, with ${s.addonNames.join(", ")}` : ""} (about Rs ${s.price})`),
    `Guide total: Rs ${listTotal(list)}`,
    "Please confirm the price and whether the date is free.",
  ].join("\n");

/** Reads "id|hours|addon,addon" from the address, so Home can hand a plan to the shoots page. */
export function shootFromParam(shoots, addons, param) {
  const [id, hours, ids = ""] = (param ?? "").split("|");
  const shoot = shoots.find((s) => s.id === id);
  if (!shoot) return null;
  const chosen = ids.split(",").filter((x) => addons.some((a) => a.id === x));
  const q = quote(shoot, Number(hours) || shoot.minHours, chosen, addons);
  return { id, name: shoot.name, hours: q.hours, addons: chosen, addonNames: addons.filter((a) => chosen.includes(a.id)).map((a) => a.name), price: q.total };
}
