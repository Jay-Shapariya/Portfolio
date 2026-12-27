import { useEffect, useRef, useState } from "react";
import { LuPhoneCall, LuRotateCw, LuSend, LuWifi } from "react-icons/lu";
import { appsById } from "../data/projects";
import { trackEvent } from "../hooks/useAnalytics";

/* 1. EatBinary: Phone (Go), landscape Tablet (Hub), and TV (Signage) on one floor */
function EatBinaryMoment({ textTone }) {
  const [step, setStep] = useState(0); // 0 idle, 1 ticket flying Go->Hub, 2 Hub received + TV slide switch
  const [tvSlide, setTvSlide] = useState(0);
  const timerRef = useRef([]);
  const isLight = textTone === "light";

  const slides = ["Lunch combo", "Chef special", "Happy hour"];
  const devices = [
    { app: appsById["eatbinary-go"], label: "Go · Phone" },
    { app: appsById["eatbinary-hub"], label: "Hub · Tablet" },
    { app: appsById["eatbinary-signage"], label: "Signage · TV" },
  ];

  const triggerOrder = () => {
    timerRef.current.forEach(clearTimeout);
    setStep(1);
    const t1 = setTimeout(() => {
      setStep(2);
      setTvSlide((s) => (s + 1) % slides.length);
    }, 680);
    const t2 = setTimeout(() => setStep(0), 2100);
    timerRef.current = [t1, t2];
  };

  useEffect(() => () => timerRef.current.forEach(clearTimeout), []);

  const surface = isLight
    ? "border-white/20 bg-white/10 text-white"
    : "border-[#0C1030]/15 bg-[#0C1030]/5 text-[#0C1030]";
  const linkClass = isLight
    ? "text-white/90 hover:text-white underline underline-offset-4"
    : "text-[#0C1030]/85 hover:text-[#0C1030] underline underline-offset-4";

  return (
    <div className={`rounded-[20px] border px-4 py-3 ${surface}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">Three devices on one floor</span>
        <button
          type="button"
          onClick={triggerOrder}
          className={`pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border px-3 text-xs font-semibold ${
            isLight
              ? "border-white/35 bg-white/15 text-white hover:bg-white/25"
              : "border-[#0C1030]/25 bg-white text-[#0C1030]"
          }`}
        >
          <LuSend className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Send test order</span>
        </button>
      </div>

      <div className="relative flex items-end justify-between gap-3 px-2 pt-1">
        {/* Flying order ticket */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-md bg-[#3DDC84] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0C1030]"
          style={{
            left: step === 1 ? "42%" : step === 2 ? "45%" : "14%",
            top: step === 1 ? "0px" : "18px",
            opacity: step === 1 ? 1 : 0,
            transform: step === 1 ? "scale(1) rotate(-4deg)" : "scale(0.8)",
            transition: "all 620ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          #KOT
        </span>

        {/* Phone (Go) */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-[58px] w-[34px] flex-col items-center justify-between rounded-[8px] border-2 border-[#0C1030] bg-white p-1 text-[#0C1030]">
            <span className="h-1 w-3.5 rounded-full bg-[#0C1030]/40" />
            <span className="font-display text-[9px] font-bold">Go</span>
            <span className="h-2 w-full rounded bg-[#7A1712]" />
          </div>
          <a
            href={devices[0].app.links[0].url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("project_link_click", {
                project: devices[0].app.title,
                link_label: "Play Store",
                url: devices[0].app.links[0].url,
              })
            }
            className={`text-[11px] font-medium ${linkClass}`}
          >
            Go store
          </a>
        </div>

        {/* Landscape Tablet (Hub) */}
        <div className="flex flex-col items-center gap-1">
          <div
            className="flex h-[48px] w-[88px] flex-col justify-between rounded-[9px] border-2 border-[#0C1030] bg-white p-1.5 text-[#0C1030] transition-transform duration-300"
            style={{
              transform: step === 2 ? "scale(1.05)" : "scale(1)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[9px] font-bold">Hub</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  step === 2 ? "bg-[#3DDC84]" : "bg-[#7A1712]/40"
                }`}
              />
            </div>
            <div className="text-[9px] font-medium text-[#0C1030]/75">
              {step === 2 ? "Order received" : "Kitchen queue"}
            </div>
          </div>
          <a
            href={devices[1].app.links[0].url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("project_link_click", {
                project: devices[1].app.title,
                link_label: "Play Store",
                url: devices[1].app.links[0].url,
              })
            }
            className={`text-[11px] font-medium ${linkClass}`}
          >
            Hub store
          </a>
        </div>

        {/* TV (Signage) */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex flex-col items-center">
            <div className="flex h-[54px] w-[104px] flex-col items-center justify-center rounded-[7px] border-2 border-[#0C1030] bg-[#0C1030] p-1 text-white">
              <span className="font-display text-[10px] font-bold">
                {slides[tvSlide]}
              </span>
              <span className="mt-0.5 text-[9px] text-white/65">
                Menu board
              </span>
            </div>
            <span className="h-1 w-9 rounded-b bg-[#0C1030]" />
          </div>
          <a
            href={devices[2].app.links[0].url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("project_link_click", {
                project: devices[2].app.title,
                link_label: "Play Store",
                url: devices[2].app.links[0].url,
              })
            }
            className={`text-[11px] font-medium ${linkClass}`}
          >
            Signage store
          </a>
        </div>
      </div>
    </div>
  );
}

/* 2. Suraksha Setu: Press and hold SOS for 1s */
function SurakshaMoment() {
  const [holdPct, setHoldPct] = useState(0);
  const [triggered, setTriggered] = useState(false);
  const rafRef = useRef(null);
  const startRef = useRef(0);

  const stopHold = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (!triggered) setHoldPct(0);
  };

  const startHold = () => {
    if (triggered || rafRef.current) return;
    startRef.current = performance.now();
    const tick = (now) => {
      const pct = Math.min(1, (now - startRef.current) / 1000);
      setHoldPct(pct);
      if (pct >= 1) {
        setTriggered(true);
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="rounded-[20px] border border-[#0C1030]/20 bg-[#0C1030]/10 p-4 text-[#0C1030]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
          {/* Expanding SOS rings */}
          {triggered && (
            <>
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full border-2 border-[#0C1030]/60"
              />
              <span
                aria-hidden="true"
                className="absolute -inset-2 rounded-full border border-[#0C1030]/35"
              />
            </>
          )}

          {/* Progress ring */}
          <svg
            aria-hidden="true"
            width="88"
            height="88"
            viewBox="0 0 88 88"
            className="pointer-events-none absolute"
          >
            <circle
              cx="44"
              cy="44"
              r="39"
              stroke="rgba(12,16,48,0.18)"
              strokeWidth="5"
              fill="none"
            />
            <circle
              cx="44"
              cy="44"
              r="39"
              stroke="#0C1030"
              strokeWidth="5"
              fill="none"
              strokeDasharray="245"
              strokeDashoffset={245 * (1 - holdPct)}
              transform="rotate(-90 44 44)"
            />
          </svg>

          <button
            type="button"
            aria-label="Press and hold SOS button for 1 second"
            aria-pressed={triggered}
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            onKeyDown={(e) => {
              if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                e.preventDefault();
                startHold();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === " " || e.key === "Enter") stopHold();
            }}
            className={`pressable relative z-10 flex h-16 w-16 select-none items-center justify-center rounded-full font-display text-sm font-bold ${
              triggered
                ? "bg-[#3DDC84] text-[#0C1030]"
                : "bg-[#0C1030] text-white"
            }`}
          >
            {triggered ? "Sent" : "SOS"}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">
              {triggered
                ? "Nearby volunteers alerted"
                : "Press and hold SOS for 1s"}
            </span>
            {triggered && (
              <button
                type="button"
                onClick={() => {
                  setTriggered(false);
                  setHoldPct(0);
                }}
                className="min-h-[44px] rounded-[12px] border border-[#0C1030]/25 bg-white px-3 text-xs font-semibold"
              >
                Reset
              </button>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-2" aria-hidden="true">
            {["Volunteer A", "Volunteer B", "Volunteer C", "Volunteer D"].map(
              (v, i) => (
                <span
                  key={v}
                  className="h-3.5 w-3.5 rounded-full border border-[#0C1030]/35 transition-all duration-300"
                  style={{
                    backgroundColor: triggered ? "#3DDC84" : "transparent",
                    transitionDelay: triggered ? `${i * 140}ms` : "0ms",
                    transform: triggered ? "scale(1.15)" : "scale(1)",
                  }}
                />
              )
            )}
          </div>

          <p className="mt-2 text-xs text-[#0C1030]/75">
            Demo only, no alert is sent.
          </p>
        </div>
      </div>
    </div>
  );
}

/* 3. 360 Smart Business Card: NFC tap swings card in, ripple spreads, phone turns */
function SmartCardMoment() {
  const [tapped, setTapped] = useState(false);

  const handleTap = () => {
    setTapped((prev) => !prev);
  };

  return (
    <div className="rounded-[20px] border border-[#0C1030]/15 bg-[#0C1030]/5 p-4 text-[#0C1030]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex h-[86px] w-[170px] items-center justify-center">
          {/* Thin NFC card swinging in */}
          <div
            aria-hidden="true"
            className="flex h-[52px] w-[82px] flex-col justify-between rounded-[10px] bg-[#0C1030] p-2 text-white"
            style={{
              transform: tapped
                ? "translateX(14px) rotate(-6deg)"
                : "translateX(-18px) rotate(-18deg)",
              transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <LuWifi className="h-3.5 w-3.5 rotate-90" />
            <span className="font-mono text-[9px]">NFC</span>
          </div>

          {/* Ripple */}
          {tapped && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border-2 border-[#2436E8]/70"
            />
          )}

          {/* Phone turning to show digital profile */}
          <div
            className="flex h-[78px] w-[46px] flex-col items-center justify-center rounded-[10px] border-2 border-[#0C1030] p-1 text-center"
            style={{
              backgroundColor: tapped ? "#2436E8" : "#FFFFFF",
              color: tapped ? "#FFFFFF" : "#0C1030",
              transform: tapped ? "rotateY(180deg)" : "rotateY(0deg)",
              transition: "all 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <span
              style={{
                transform: tapped ? "rotateY(180deg)" : "none",
                display: "inline-block",
              }}
              className="font-display text-[9px] font-bold leading-tight"
            >
              {tapped ? "Profile\nready" : "Tap\nback"}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">
            {tapped ? "Contact card shared" : "Contactless NFC card tap"}
          </div>
          <p className="mt-1 text-xs text-[#0C1030]/75">
            {tapped
              ? "Recipient sees social links and portfolio with no app required."
              : "Tap the card to trigger the NFC ripple and flip the phone."}
          </p>
          <button
            type="button"
            onClick={handleTap}
            className="pressable mt-2.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-[#0C1030] px-3.5 text-xs font-semibold text-white"
          >
            <LuWifi className="h-3.5 w-3.5 rotate-90" aria-hidden="true" />
            <span>{tapped ? "Reset tap" : "Tap card"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* 4. UnApp: incoming call shakes lightly, then auto-answers itself */
function UnAppMoment() {
  const [phase, setPhase] = useState("ringing"); // ringing | answered
  const timerRef = useRef(null);

  const playCycle = () => {
    clearTimeout(timerRef.current);
    setPhase("ringing");
    timerRef.current = setTimeout(() => {
      setPhase("answered");
    }, 1800);
  };

  useEffect(() => {
    playCycle();
    return () => clearTimeout(timerRef.current);
  }, []);

  return (
    <div className="rounded-[20px] border border-[#0C1030]/20 bg-[#0C1030]/10 p-4 text-[#0C1030]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex h-[74px] w-[144px] items-center gap-2.5 rounded-[14px] border-2 border-[#0C1030] bg-[#0C1030] px-3 text-white transition-transform duration-200"
          style={{
            transform: phase === "ringing" ? "rotate(-2deg)" : "rotate(0deg)",
          }}
        >
          <span
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              phase === "answered"
                ? "bg-[#3DDC84] text-[#0C1030]"
                : "bg-[#FF3D7F] text-white"
            }`}
          >
            <LuPhoneCall className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">Unknown</div>
            <div className="text-[11px] text-white/75">
              {phase === "answered" ? "Auto-answered" : "Incoming call"}
            </div>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">
            {phase === "answered"
              ? "Picked up automatically"
              : "Filtering unknown call…"}
          </div>
          <p className="mt-1 text-xs text-[#0C1030]/75">
            Simulated TelecomManager call handoff.
          </p>
          <button
            type="button"
            onClick={playCycle}
            className="pressable mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#0C1030]/25 bg-white px-3.5 text-xs font-semibold text-[#0C1030]"
          >
            <LuRotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay call</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* 5. Eat at Home: Customer and Host phones angled toward each other */
function EatAtHomeMoment() {
  const customer = appsById["eat-at-home"];
  const host = appsById["eat-at-home-host"];

  return (
    <div className="rounded-[20px] border border-[#0C1030]/15 bg-[#0C1030]/5 p-4 text-[#0C1030]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex items-center gap-4 px-2"
          style={{ perspective: "600px" }}
        >
          <div
            className="flex h-[78px] w-[46px] flex-col justify-between rounded-[10px] border-2 border-[#0C1030] bg-white p-1.5 text-center"
            style={{ transform: "rotateY(22deg)" }}
          >
            <span className="h-1 w-4 mx-auto rounded-full bg-[#0C1030]/35" />
            <span className="font-display text-[8px] font-bold leading-tight">
              Book
              <br />
              meal
            </span>
            <span className="h-2 rounded bg-[#C2591A]" />
          </div>

          <span
            aria-hidden="true"
            className="h-0.5 w-6 rounded-full bg-[#0C1030]/40"
          />

          <div
            className="flex h-[78px] w-[46px] flex-col justify-between rounded-[10px] border-2 border-[#0C1030] bg-[#0C1030] p-1.5 text-center text-white"
            style={{ transform: "rotateY(-22deg)" }}
          >
            <span className="h-1 w-4 mx-auto rounded-full bg-white/35" />
            <span className="font-display text-[8px] font-bold leading-tight">
              Home
              <br />
              cook
            </span>
            <span className="h-2 rounded bg-[#3DDC84]" />
          </div>
        </div>

        <div className="min-w-0 flex-1 text-xs">
          <div className="text-sm font-semibold">Two phones facing</div>
          <div className="mt-1.5 flex flex-wrap gap-3">
            <a
              href={customer.links[0].url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("project_link_click", {
                  project: customer.title,
                  link_label: "Play Store",
                  url: customer.links[0].url,
                })
              }
              className="font-medium underline underline-offset-4"
            >
              Customer app
            </a>
            <a
              href={host.links[0].url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent("project_link_click", {
                  project: host.title,
                  link_label: "Play Store",
                  url: host.links[0].url,
                })
              }
              className="font-medium underline underline-offset-4"
            >
              Host app
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SpecialMoments({ moment, textTone }) {
  switch (moment) {
    case "three-devices":
      return <EatBinaryMoment textTone={textTone} />;
    case "sos-rings":
      return <SurakshaMoment />;
    case "nfc-tap":
      return <SmartCardMoment />;
    case "incoming-call":
      return <UnAppMoment />;
    case "two-phones":
      return <EatAtHomeMoment />;
    default:
      return null;
  }
}
