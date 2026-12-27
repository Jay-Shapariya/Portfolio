import { useEffect, useRef, useState } from "react";
import {
  LuCalendar,
  LuCheck,
  LuMail,
  LuMapPin,
  LuPhone,
  LuSend,
} from "react-icons/lu";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { profile } from "../data/profile";
import { sceneState } from "../store/scene";

export default function Contact({ use3D = false }) {
  const slotRef = useRef(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    _honey: "",
  });

  useEffect(() => {
    const updateSlot = () => {
      if (!slotRef.current) return;
      const r = slotRef.current.getBoundingClientRect();
      sceneState.contactSlotRect = {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      };
    };

    updateSlot();
    window.addEventListener("scroll", updateSlot, { passive: true });
    window.addEventListener("resize", updateSlot);
    return () => {
      window.removeEventListener("scroll", updateSlot);
      window.removeEventListener("resize", updateSlot);
    };
  }, []);

  const [status, setStatus] = useState({
    state: "idle", // idle | sending | success | error
    text: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "name") sceneState.contactName = value;
    if (name === "subject") sceneState.contactSubject = value;
    if (name === "message") sceneState.contactMessage = value;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData._honey) {
      // Quietly discard automated spam submissions.
      setStatus({
        state: "success",
        text: "Message sent. Jay will get back to you.",
      });
      return;
    }

    setStatus({ state: "sending", text: "" });
    sceneState.contactStatus = "sending";

    try {
      const response = await fetch(profile.formSubmitEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _honey: formData._honey,
          _subject: `New Portfolio Message: ${formData.subject}`,
        }),
      });

      if (!response.ok) {
        throw new Error("Form submission failed");
      }

      setStatus({
        state: "success",
        text: "Message sent. Jay will get back to you.",
      });
      sceneState.contactStatus = "success";
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
        _honey: "",
      });
      sceneState.contactName = "";
      sceneState.contactSubject = "";
      sceneState.contactMessage = "";
    } catch {
      setStatus({
        state: "error",
        text: `Message didn't send. Email ${profile.email} instead.`,
      });
      sceneState.contactStatus = "error";
    }
  };

  return (
    <section
      id="contact"
      data-nav-tone="light"
      className="relative overflow-hidden py-24 text-white md:py-32"
      style={{
        backgroundColor: "#0D1768",
        backgroundImage:
          "radial-gradient(56% 54% at 78% 48%, rgba(59, 82, 255, 0.65) 0%, rgba(28, 45, 224, 0.42) 45%, rgba(6, 10, 29, 0.96) 100%), radial-gradient(36% 36% at 15% 20%, rgba(61, 220, 132, 0.14) 0%, rgba(6, 10, 29, 0) 70%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid-dark opacity-55"
      />
      <div className="studio-container relative z-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        {/* Left: form + direct contact */}
        <div className="lg:col-span-7">
          <h2 className="display-section text-white">Send a message</h2>
          <p className="mt-3 text-white/85">
            Available for mobile app development roles and product builds from{" "}
            {profile.city}.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
            noValidate={false}
          >
            {/* FormSubmit honeypot spam field */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
            >
              <label htmlFor="contact-honey">Leave this field empty</label>
              <input
                id="contact-honey"
                type="text"
                name="_honey"
                tabIndex={-1}
                autoComplete="off"
                value={formData._honey}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-sm font-medium text-white"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="min-h-[48px] w-full rounded-[14px] border border-white/25 bg-[#0C1030]/35 px-4 text-white placeholder:text-white/55 focus:border-white focus:bg-[#0C1030]/50 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-sm font-medium text-white"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="min-h-[48px] w-full rounded-[14px] border border-white/25 bg-[#0C1030]/35 px-4 text-white placeholder:text-white/55 focus:border-white focus:bg-[#0C1030]/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                placeholder="What are we building?"
                className="min-h-[48px] w-full rounded-[14px] border border-white/25 bg-[#0C1030]/35 px-4 text-white placeholder:text-white/55 focus:border-white focus:bg-[#0C1030]/50 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                data-lenis-prevent
                name="message"
                required
                rows={4}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about the app, timeline, or role..."
                className="w-full resize-y rounded-[14px] border border-white/25 bg-[#0C1030]/35 px-4 py-3 text-white placeholder:text-white/55 focus:border-white focus:bg-[#0C1030]/50 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={status.state === "sending"}
                className="pressable inline-flex min-h-[48px] items-center gap-2 rounded-[14px] bg-white px-6 text-sm font-semibold text-[#2436E8] hover:bg-[#EEF1F8] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <LuSend className="h-4 w-4" aria-hidden="true" />
                <span>
                  {status.state === "sending" ? "Sending" : "Send message"}
                </span>
              </button>

              {status.text && (
                <p
                  role={status.state === "error" ? "alert" : "status"}
                  className={`rounded-[14px] px-4 py-2.5 text-sm font-medium ${
                    status.state === "success"
                      ? "bg-[#3DDC84] text-[#0C1030]"
                      : "bg-[#0C1030] text-white border border-white/30"
                  }`}
                >
                  {status.text}
                </p>
              )}
            </div>
          </form>

          {/* Direct channels */}
          <div className="mt-10 grid grid-cols-1 gap-3 border-t border-white/20 pt-8 text-sm sm:grid-cols-2">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-white/90 no-underline hover:text-white"
            >
              <LuMail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="break-all">{profile.email}</span>
            </a>
            <a
              href={profile.phoneHref}
              className="inline-flex min-h-[44px] items-center gap-2.5 text-white/90 no-underline hover:text-white"
            >
              <LuPhone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{profile.phone}</span>
            </a>
            <div className="inline-flex min-h-[44px] items-center gap-2.5 text-white/90">
              <LuMapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{profile.city}</span>
            </div>
            <a
              href={profile.calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-white/90 no-underline hover:text-white"
            >
              <LuCalendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Calendly</span>
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-white/90 no-underline hover:text-white"
            >
              <FaLinkedin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-white/90 no-underline hover:text-white"
            >
              <FaGithub className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* Right: 3D Contact phone slot (throttled 100ms canvas texture) or HTML fallback */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div
            ref={slotRef}
            data-contact-stage
            className="flex min-h-[480px] w-full max-w-[320px] items-center justify-center"
          >
            {!use3D && (
              <div className="relative w-full max-w-[300px] rounded-[38px] border-[6px] border-[#0C1030] bg-[#0C1030] p-2.5 text-[#0C1030]">
                <div className="relative flex h-[480px] flex-col overflow-hidden rounded-[28px] bg-[#EEF1F8]">
                  <div className="flex items-center justify-between bg-[#0C1030] px-4 py-3 text-white">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={profile.avatar || profile.portrait}
                        alt={profile.name}
                        width={32}
                        height={32}
                        loading="lazy"
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-semibold leading-tight">
                          {profile.name}
                        </div>
                        <div className="text-[11px] text-[#3DDC84]">
                          Replies by email
                        </div>
                      </div>
                    </div>
                  </div>

                  {status.state === "success" && (
                    <div
                      role="status"
                      className="mx-3 mt-3 flex items-start gap-2 rounded-[14px] bg-[#3DDC84] p-3 text-xs font-semibold text-[#0C1030]"
                    >
                      <LuCheck
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Message sent. Jay will get back to you.</span>
                    </div>
                  )}

                  <div
                    data-lenis-prevent
                    className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4"
                  >
                    <div className="max-w-[85%] self-start rounded-[16px] rounded-tl-sm bg-white px-3.5 py-2.5 text-sm text-[#0C1030]">
                      Hi, send me a note about your app or role and it lands
                      right in my inbox.
                    </div>

                    {(formData.subject || formData.message) && (
                      <div className="max-w-[88%] self-end rounded-[16px] rounded-tr-sm bg-[#2436E8] px-3.5 py-2.5 text-sm text-white">
                        {formData.subject && (
                          <div className="mb-1 text-xs font-semibold text-white/85">
                            {formData.subject}
                          </div>
                        )}
                        <p className="m-0 whitespace-pre-wrap break-words text-sm leading-snug text-white">
                          {formData.message || "..."}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-[#0C1030]/10 bg-white px-4 py-3 text-xs text-[#0C1030]/60">
                    {formData.name
                      ? `Drafting as ${formData.name}`
                      : "Live preview updates as you type"}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
