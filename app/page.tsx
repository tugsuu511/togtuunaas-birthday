"use client";

import { Baby, CalendarDays, Check, Heart, LoaderCircle, MapPin, Minus, Plus, Sparkles, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { EVENT_START, INVITATION, INVITATION_DATE } from "@/lib/invitation";

type Attendance = "yes" | "no";
type InvitationStage = "sealed" | "opening" | "open";

const { year, month, day, time, venue, address, mapUrl } = INVITATION;
const weekdays = ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"];
const weekdayNames = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];
const firstDay = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
const weekday = weekdayNames[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];

function getCountdown() {
  const remaining = Math.max(0, Date.parse(EVENT_START) - Date.now());

  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining / 3_600_000) % 24),
    minutes: Math.floor((remaining / 60_000) % 60),
    seconds: Math.floor((remaining / 1_000) % 60),
  };
}

function Countdown() {
  const [countdown, setCountdown] = useState<ReturnType<typeof getCountdown> | null>(null);

  useEffect(() => {
    const update = () => setCountdown(getCountdown());
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, []);

  const units = [
    { label: "Өдөр", value: countdown?.days },
    { label: "Цаг", value: countdown?.hours },
    { label: "Минут", value: countdown?.minutes },
    { label: "Секунд", value: countdown?.seconds },
  ];

  return (
    <div className="countdown" aria-label="Баяр хүртэл">
      <p>Баяр хүртэл</p>
      <div className="countdown-grid">
        {units.map(({ label, value }) => (
          <div key={label}>
            <strong>{value === undefined ? "–" : String(value).padStart(2, "0")}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Counter({ label, hint, value, onChange, icon }: {
  label: string;
  hint: string;
  value: number;
  onChange: (value: number) => void;
  icon: ReactNode;
}) {
  return (
    <div className="counter-row">
      <div className="counter-copy">
        <span className="counter-icon" aria-hidden="true">{icon}</span>
        <span><strong>{label}</strong><small>{hint}</small></span>
      </div>
      <div className="counter-control" role="group" aria-label={label}>
        <button type="button" aria-label={`${label} хасах`} onClick={() => onChange(value - 1)} disabled={value === 0}>
          <Minus size={17} aria-hidden="true" />
        </button>
        <output aria-label={label}>{value}</output>
        <button type="button" aria-label={`${label} нэмэх`} onClick={() => onChange(value + 1)} disabled={value === 20}>
          <Plus size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function RsvpForm() {
  const [attendance, setAttendance] = useState<Attendance>("yes");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const confirmation = useRef<HTMLDialogElement>(null);

  async function submitRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const guestName = String(form.get("guestName") ?? "").trim();
    const attending = attendance === "yes";

    if (!guestName) {
      setErrorMessage("Нэрээ оруулна уу.");
      return;
    }

    if (attending && adults + children + infants === 0) {
      setErrorMessage("Ирэх хүний тоог оруулна уу.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          attendance,
          adults: attending ? adults : 0,
          children: attending ? children : 0,
          infants: attending ? infants : 0,
          note: "",
        }),
      });
      if (!response.ok) throw new Error("RSVP submission failed");
      confirmation.current?.showModal();
    } catch {
      setErrorMessage("Хариуг хадгалж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form className="rsvp-form" onSubmit={submitRsvp}>
        <fieldset className="rsvp-fields" disabled={isSubmitting}>
          <label className="field-label" htmlFor="guestName">Таны нэр</label>
          <input id="guestName" name="guestName" type="text" autoComplete="name" placeholder="Жишээ нь Бат болон гэр бүл" maxLength={80} required />

          <fieldset className="attendance-field">
            <legend>Та хүрэлцэн ирэх үү?</legend>
            <div className="attendance-options">
              <label>
                <input type="radio" name="attendance" value="yes" checked={attendance === "yes"} onChange={() => setAttendance("yes")} />
                Тийм, очно
              </label>
              <label>
                <input type="radio" name="attendance" value="no" checked={attendance === "no"} onChange={() => setAttendance("no")} />
                Уучлаарай, очихгүй
              </label>
            </div>
          </fieldset>

          {attendance === "yes" && (
            <div className="guest-counts">
              <Counter label="Нярай" hint="0–2 нас" value={infants} onChange={setInfants} icon={<Baby size={20} />} />
              <Counter label="Хүүхэд" hint="2–9 нас" value={children} onChange={setChildren} icon={<Baby size={20} />} />
              <Counter label="Том хүн" hint="10+ нас" value={adults} onChange={setAdults} icon={<Users size={20} />} />
            </div>
          )}

          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
          <button className="action-button submit-button" type="submit">
            {isSubmitting ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Heart size={18} aria-hidden="true" />}
            {isSubmitting ? "Хадгалж байна…" : "Хариугаа илгээх"}
          </button>
        </fieldset>
      </form>

      <dialog ref={confirmation} className="thank-dialog" aria-labelledby="thank-title" aria-describedby="thank-message">
        <div className="confirmation-icon"><Check size={28} aria-hidden="true" /></div>
        <h3 id="thank-title">Хариу өгсөнд баярлалаа!</h3>
        <p id="thank-message">
          {attendance === "yes"
            ? `${adults + children + infants} зочин ирэхээр бүртгэгдлээ. Баяраар уулзацгаая!`
            : "Таны хариуг хүлээн авлаа."}
        </p>
        <form method="dialog"><button type="submit" className="action-button">Хаах</button></form>
      </dialog>
    </>
  );
}

export default function Home() {
  const [stage, setStage] = useState<InvitationStage>("sealed");
  const invitationTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (stage === "open") {
      invitationTitle.current?.focus({ preventScroll: true });
      return;
    }

    if (stage === "opening") {
      // Finish the transition even if the browser skips the animation event.
      const fallback = window.setTimeout(() => setStage("open"), 1200);
      return () => window.clearTimeout(fallback);
    }
  }, [stage]);

  function openInvitation() {
    if (stage !== "sealed") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStage(reducedMotion ? "open" : "opening");
  }

  return (
    <>
      {stage !== "open" && (
        <section
          className="invitation invitation-cover"
          aria-labelledby="cover-title"
          data-opening={stage === "opening" ? "true" : undefined}
          onAnimationEnd={(event) => {
            if (stage === "opening" && event.target === event.currentTarget) setStage("open");
          }}
        >
          <div className="cover-inner">
            <p className="cover-eyebrow">{INVITATION.age} насны төрсөн өдрийн урилга</p>
            <h1 id="cover-title">{INVITATION.name}</h1>
            <time className="cover-date" dateTime={EVENT_START}>{INVITATION_DATE} · {time}</time>

            <button type="button" className="envelope-button" onClick={openInvitation} disabled={stage === "opening"}>
              <span className="envelope-stage" aria-hidden="true">
                <Sparkles className="cover-sparkle cover-sparkle-left" size={27} strokeWidth={1.3} />
                <Sparkles className="cover-sparkle cover-sparkle-right" size={35} strokeWidth={1.3} />
                <span className="envelope-back" />
                <span className="envelope-letter"><Heart size={19} /> <strong>{INVITATION.name}</strong></span>
                <span className="envelope-front" />
                <span className="envelope-flap" />
                <span className="envelope-seal"><Heart size={24} fill="currentColor" strokeWidth={1.5} /></span>
              </span>
              <span className="envelope-action">Урилгаа нээх</span>
            </button>
          </div>
        </section>
      )}

      <div className="invitation" hidden={stage !== "open"}>
        <header className="invitation-header">
          <div className="invitation-width header-inner">
            <a className="wordmark" href="#top" aria-label={`${INVITATION.name} · Нүүр`}>
              <Heart size={19} fill="currentColor" aria-hidden="true" />{INVITATION.name}
            </a>
            <nav aria-label="Урилгын цэс">
              <a className="details-link" href="#details">Хэзээ, хаана</a>
              <a className="header-rsvp" href="#rsvp">Ирц мэдэгдэх</a>
            </nav>
          </div>
        </header>

        <main id="top">
          <section className="invitation-width hero" aria-labelledby="invitation-title">
            <div className="hero-copy">
              <p className="eyebrow">Төрсөн өдрийн урилга</p>
              <h1 id="invitation-title" ref={invitationTitle} tabIndex={-1}>{INVITATION.possessiveName}<em>төрсөн өдөр</em></h1>
              <p className="hero-intro">Бяцхан охин {INVITATION.possessiveName} анхны төрсөн өдрийн баярт таныг гэр бүлээрээ хүрэлцэн ирэхийг урьж байна.</p>

              <div className="hero-facts">
                <div>
                  <CalendarDays size={20} aria-hidden="true" />
                  <time dateTime={EVENT_START}>{INVITATION_DATE}<small>{time} цагт</small></time>
                </div>
                <div>
                  <MapPin size={20} aria-hidden="true" />
                  <p>{venue}<small>Хан Голомт Резиденс</small></p>
                </div>
              </div>

              <a className="action-button" href="#rsvp"><Heart size={18} aria-hidden="true" /> Ирцээ мэдэгдэх</a>
            </div>

            <div className="hero-art">
              <Sparkles className="sparkle sparkle-top" size={40} strokeWidth={1.25} aria-hidden="true" />
              <Sparkles className="sparkle sparkle-bottom" size={30} strokeWidth={1.25} aria-hidden="true" />
              <div className="art-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={INVITATION.portrait} alt="Г.Уярал төрсөн өдрийн бялууныхаа дэргэд" width={1200} height={1200} fetchPriority="high" />
              </div>
            </div>
          </section>

          <section className="first-birthday invitation-width" aria-labelledby="first-birthday-title">
            <Sparkles className="birthday-sparkle birthday-sparkle-left" size={30} strokeWidth={1.2} aria-hidden="true" />
            <h2 id="first-birthday-title"><span>{INVITATION.age}</span> нас хүрлээ!</h2>
            <Sparkles className="birthday-sparkle birthday-sparkle-right" size={33} strokeWidth={1.2} aria-hidden="true" />
          </section>

          <section className="details-section" id="details" aria-labelledby="details-title">
            <div className="invitation-width">
              <h2 id="details-title">Хэзээ, хаана</h2>
              <div className="details-grid">
                <div className="detail-card date-card">
                  <div className="detail-card-title">
                    <span className="detail-icon"><CalendarDays size={23} aria-hidden="true" /></span>
                    <div>
                      <h3>{INVITATION_DATE}</h3>
                      <p>{weekday} гараг · {time} цагт</p>
                    </div>
                  </div>
                  <div className="calendar" aria-hidden="true">
                    {weekdays.map((label) => <span key={label} className="calendar-weekday">{label}</span>)}
                    {Array.from({ length: firstDay }, (_, index) => <span key={`blank-${index}`} />)}
                    {Array.from({ length: daysInMonth }, (_, index) => (
                      <span key={index} className={index + 1 === day ? "calendar-selected" : undefined}>{index + 1}</span>
                    ))}
                  </div>
                </div>

                <div className="detail-card location-card">
                  <div className="detail-card-title">
                    <span className="detail-icon"><MapPin size={23} aria-hidden="true" /></span>
                    <div>
                      <h3>{venue}</h3>
                      <address>{address.map((line) => <span key={line}>{line}</span>)}</address>
                    </div>
                  </div>
                  <a className="action-button outline-button" href={mapUrl} target="_blank" rel="noreferrer">Газрын зураг харах</a>
                  <Countdown />
                </div>
              </div>
            </div>
          </section>

          <section className="rsvp-section invitation-width" id="rsvp" aria-labelledby="rsvp-title">
            <div className="rsvp-copy">
              <Heart size={28} strokeWidth={1.4} aria-hidden="true" />
              <h2 id="rsvp-title">Ирцээ мэдэгдээрэй</h2>
              <p>Ирэх эсэх болон хамт ирэх хүний тоогоо мэдэгдээрэй.</p>
            </div>
            <RsvpForm />
          </section>
        </main>

        <footer className="invitation-footer"><Heart size={16} fill="currentColor" aria-hidden="true" />{INVITATION.possessiveName} төрсөн өдөр</footer>
      </div>
    </>
  );
}
