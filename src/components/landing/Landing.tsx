import Link from "next/link";
import SignUpForm from "@/app/signup/SignUpForm";
import { DRAWINGS, type DrawingName } from "./Drawings";
import LandingMotion from "./LandingMotion";
import "./landing.css";

const HEADLINE = "Buy and sell with students at your school.";
const SENTENCE =
  "Dorm furniture. Game tickets. Parking passes. A sublease for the summer. The rain jacket you wore twice.";

// Example items. "drift" is how far each card moves as you scroll away: x, y, extra tilt.
const PILE: { item: Item; place: string; tilt: number; drift: string }[] = [
  { item: ["fridge", "Mini fridge", "$65"], place: "landing-left", tilt: -9, drift: "-70,-190,-9" },
  { item: ["tickets", "Game tickets", "$90"], place: "landing-right", tilt: 8, drift: "60,-290,12" },
  { item: ["lamp", "Desk lamp", "$18"], place: "landing-front", tilt: -4, drift: "0,-40,4" },
];

const STEPS = [
  ["Post it in a minute", "Add a photo, a price and where you can meet."],
  ["Chat in the app", "Buyers message you there, so you don’t have to share your number."],
  ["Meet in person", "Pick a public spot, hand it over and mark it sold."],
];

const SCHOOLS: { name: string; items: Item[] }[] = [
  { name: "NC State", items: [["lamp", "Desk lamp", "$18"], ["fridge", "Mini fridge", "$65"], ["tickets", "Game tickets", "$90"]] },
  { name: "UNC Chapel Hill", items: [["jacket", "Rain jacket", "$25"], ["chair", "Desk chair", "$40"], ["parking", "Parking pass", "$120"]] },
  { name: "Duke", items: [["chair", "Office chair", "$35"], ["tickets", "Two seats", "$70"], ["jacket", "Green shell", "$30"]] },
];

type Item = [DrawingName, string, string];

function ItemCard({ item: [drawing, title, price] }: { item: Item }) {
  const Drawing = DRAWINGS[drawing];
  return (
    <div className="landing-item">
      <Drawing />
      <div>
        <span>{title}</span>
        <span>{price}</span>
      </div>
    </div>
  );
}

/** The home page for visitors who aren't signed in. */
export default function Landing() {
  return (
    <LandingMotion>
      <section className="landing-hero">
        <div>
          <h1 className="display text-[clamp(2.875rem,7.2vw,6.5rem)] leading-none text-accent">
            {HEADLINE.split(" ").map((word, i) => (
              <span key={i}>
                <span className="landing-head-word" style={{ animationDelay: `${i * 55}ms` }}>
                  {word}
                </span>{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[28em] text-[1.0625rem] text-soft sm:text-[1.1875rem]">
            Dorm furniture, game tickets, parking passes and subleases, sold by people you can meet
            between classes.
          </p>
          <div className="mt-8 flex items-center gap-6">
            <Link href="/signup" className="btn">
              Create account
            </Link>
            <Link href="/login" className="text-link">
              Sign in
            </Link>
          </div>
        </div>
        <div className="landing-pile" aria-hidden="true">
          {PILE.map(({ item, place, tilt, drift }, i) => (
            <div
              key={item[0]}
              data-card
              data-tilt={tilt}
              data-drift={drift}
              className={`landing-card ${place}`}
              style={{ transform: `rotate(${tilt}deg)` }}
            >
              <div className="landing-deal" style={{ animationDelay: `${200 + i * 110}ms` }}>
                <ItemCard item={item} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-words">
        <p className="display">
          {SENTENCE.split(" ").map((word, i) => (
            <span key={i} data-word>
              {word}{" "}
            </span>
          ))}
        </p>
      </section>

      <section data-scene="3" className="landing-scene" aria-label="How it works">
        <div className="landing-stick landing-how">
          <div className="landing-steps">
            {STEPS.map(([title, text], i) => (
              <div key={title} data-step={i} className="landing-step">
                <h2 className="display text-[2.25rem] leading-none text-accent lg:text-[3.5rem]">{title}</h2>
                <p className="mt-2.5 max-w-[26em] text-soft">{text}</p>
              </div>
            ))}
          </div>
          <Phone />
        </div>
      </section>

      <section data-scene={SCHOOLS.length} className="landing-scene" aria-label="Browse other schools">
        <div className="landing-stick">
          <div className="w-full">
            <h2 className="display text-[clamp(2.25rem,5.2vw,4.5rem)] leading-[1.05] text-accent">
              <span className="block">For sale at</span>
              <span className="landing-roll">
                {SCHOOLS.map(({ name }, i) => (
                  <span key={name} data-step={i}>
                    {name}
                  </span>
                ))}
              </span>
            </h2>
            <p className="mt-5 max-w-[34em] text-soft">
              You sell at your own school. Browse any other one, whether you&apos;re visiting for a game or
              moving there for the summer.
            </p>
            <div className="landing-shelf" aria-hidden="true">
              {[0, 1, 2].map((slot) => (
                <div key={slot}>
                  {SCHOOLS.map(({ name, items }, i) => (
                    <div key={name} data-step={i} style={{ transitionDelay: `${slot * 60}ms` }}>
                      <ItemCard item={items[slot]} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="landing-join">
        <div className="landing-panel">
          <h2 className="display text-[clamp(2.625rem,5.4vw,5rem)] leading-none">
            Someone wants your old lamp.
          </h2>
          <p className="mt-5 max-w-[28em]">Listing is free. All you need is a school email.</p>
        </div>
        <div className="px-5 py-10 sm:px-10">
          <SignUpForm next="/" headingLevel="h2" />
        </div>
      </section>
    </LandingMotion>
  );
}

/** A listing being posted, discussed and sold. "data-at" is the scroll position where a part appears. */
function Phone() {
  const Lamp = DRAWINGS.lamp;
  const line = (label: string, value: string, at: number) => (
    <div className="landing-line">
      <span className="text-soft">{label}</span>
      <span data-at={at} className="landing-pop">
        {value}
      </span>
    </div>
  );
  return (
    <div className="landing-phone" aria-hidden="true">
      <div data-step={0} className="landing-screen">
        <p className="display text-2xl">Post a listing</p>
        <div className="landing-shot">
          <div data-at={0.03} className="landing-pop">
            <Lamp />
          </div>
        </div>
        {line("Title", "Desk lamp", 0.08)}
        {line("Price", "$18", 0.13)}
        {line("Pickup", "Student union", 0.18)}
        <span data-at={0.23} className="btn mt-auto landing-pop">
          Post listing
        </span>
      </div>
      <div data-step={1} className="landing-screen">
        <p className="display text-2xl">Desk lamp</p>
        <span data-at={0.36} className="landing-pop landing-theirs">Hi, is this still available?</span>
        <span data-at={0.42} className="landing-pop landing-mine">Yes, it is.</span>
        <span data-at={0.48} className="landing-pop landing-theirs">Can you meet at the student union at 4?</span>
        <span data-at={0.55} className="landing-pop landing-mine">See you then.</span>
      </div>
      <div data-step={2} className="landing-screen">
        <div className="landing-shot">
          <Lamp />
          <span data-at={0.76} className="landing-stamp">
            Sold
          </span>
        </div>
        <p className="display text-2xl">Desk lamp</p>
        <p className="font-medium">$18</p>
        <p data-at={0.84} className="text-soft landing-pop">
          Handed over at the student union.
        </p>
      </div>
    </div>
  );
}
