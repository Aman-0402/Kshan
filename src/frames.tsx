import { CalendarCheck, Camera, Clock, Images } from "lucide-react";
import { PLACE } from "./site";
import { href } from "./nav";
import { photo } from "./fx";
import { rupees } from "./extras";

/** Four plain facts under the hero, worked out from the studio's own data. */
export function Facts() {
  const from = Math.min(...PLACE.shoots.map((s) => s.perHour * s.minHours));
  const items = [
    { Icon: Clock, big: "Mon to Sat, 10 am to 8 pm", small: "Shoots by appointment" },
    { Icon: Camera, big: `${PLACE.shoots.length} kinds of shoot`, small: `Guide price from ${rupees(from)}` },
    { Icon: Images, big: "Photos in a private album", small: "Edited, downloadable, prints on request" },
    { Icon: CalendarCheck, big: `${PLACE.booking.advancePercent}% advance holds the date`, small: "The studio confirms price and day" },
  ];
  return (
    <section className="wrap" aria-label="At a glance">
      <ul className="facts">
        {items.map(({ Icon, big, small }) => (
          <li key={big} data-reveal>
            <Icon size={26} aria-hidden />
            <b>{big}</b>
            <span>{small}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const FRAMES: { name: string; label: string; id: string }[] = [
  { name: "wedding-5", label: "Weddings", id: "wedding" },
  { name: "portrait-2", label: "Portraits", id: "portrait" },
  { name: "family-2", label: "Family and kids", id: "family" },
  { name: "newborn-2", label: "Newborn", id: "newborn" },
  { name: "product-1", label: "Product", id: "product" },
];

/** Real photos by kind of shoot, each opening that shoot's card. These are stand-in photos, not this studio's work. */
export function Frames() {
  return (
    <section className="wrap py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="title" data-reveal>Frames we love</h2>
        <a className="btn" href={href("gallery/")}>All photos</a>
      </div>
      <ul className="frames">
        {FRAMES.map((f) => (
          <li key={f.name} data-reveal>
            <a href={href(`packages/#${f.id}`)}>
              <img src={photo(f.name)} alt="" loading="lazy" decoding="async" />
              <span>{f.label}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">Stand-in photos from the public domain. A real studio shows its own work here.</p>
    </section>
  );
}

/** Three prints on a table, for hero screens that do not get the 3D ring. */
export const Polaroids = () => (
  <div className="polaroids" aria-hidden>
    {["portrait-2", "wedding-5", "newborn-2"].map((n) => <img key={n} src={photo(n)} alt="" width={360} height={420} />)}
  </div>
);
