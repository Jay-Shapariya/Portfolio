import { motion } from "framer-motion";
import { LuBriefcase, LuCalendar, LuCheck, LuMapPin } from "react-icons/lu";
import { experiences } from "../data/experience";

export default function Releases() {
  return (
    <section
      id="experience"
      data-nav-tone="dark"
      className="relative overflow-hidden bg-[#F1F4FA] py-24 text-[#080D24] md:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid-light opacity-60"
      />

      <div className="studio-container relative z-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[56ch]">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#080D24]/15 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-[#1C2DE0]">
              <LuBriefcase className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WORK EXPERIENCE · 3+ YEARS</span>
            </span>
            <h2 className="display-section mt-4 text-[#080D24]">
              Career progression
            </h2>
            <p className="mt-4 text-[#080D24]/75">
              From shipping my first production Flutter app as an intern to
              leading multi-device mobile ecosystems across Android, iOS,
              tablets, and TVs.
            </p>
          </div>
        </div>

        <div className="relative mt-14">
          {/* Glowing vertical career spine (desktop & tablet) */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-[19px] top-4 hidden w-[2px] bg-gradient-to-b from-[#1C2DE0] via-[#4F46E5]/50 to-[#080D24]/10 md:block"
          />

          <div className="space-y-8">
            {experiences.map((exp, index) => {
              const isCurrent = index === 0;
              return (
                <motion.article
                  key={exp.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative md:pl-14"
                >
                  {/* Timeline node */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-[10px] top-9 hidden h-5 w-5 items-center justify-center rounded-full border-2 md:flex ${
                      isCurrent
                        ? "border-[#1C2DE0] bg-white shadow-[0_0_0_6px_rgba(28,45,224,0.16)]"
                        : "border-[#080D24]/25 bg-white"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCurrent ? "bg-[#3DDC84]" : "bg-[#1C2DE0]"
                      }`}
                    />
                  </div>

                  {/* Elevated Role Card */}
                  <div className="group rounded-[26px] border border-[#080D24]/10 bg-white p-6 shadow-[0_14px_38px_-24px_rgba(8,13,36,0.35)] transition-all duration-300 hover:border-[#1C2DE0]/45 hover:shadow-[0_22px_50px_-24px_rgba(28,45,224,0.28)] sm:p-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="rounded-full bg-[#1C2DE0]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#1C2DE0]">
                            {exp.level}
                          </span>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3DDC84]/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#0B6B38]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
                              Current
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 font-display text-2xl font-bold leading-tight text-[#080D24] sm:text-3xl">
                          {exp.role}
                        </h3>
                        <p className="mt-1 text-base font-semibold text-[#1C2DE0] sm:text-lg">
                          {exp.company}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                        <div className="inline-flex items-center gap-2 rounded-[12px] border border-[#080D24]/10 bg-[#F1F4FA] px-3.5 py-2 text-xs font-semibold text-[#080D24] sm:text-sm">
                          <LuCalendar
                            className="h-4 w-4 text-[#1C2DE0]"
                            aria-hidden="true"
                          />
                          <span>{exp.dates}</span>
                          <span className="text-[#080D24]/45">·</span>
                          <span className="font-mono text-xs text-[#080D24]/70">
                            {exp.duration}
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-[#080D24]/65 sm:text-sm">
                          <LuMapPin
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{exp.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* Key impact & ownership pointers (clean — no "What changed" label!) */}
                    <ul className="mt-6 space-y-3 border-t border-[#080D24]/10 pt-6">
                      {exp.highlights.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-3 text-[0.96rem] leading-relaxed text-[#080D24]/82"
                        >
                          <span
                            className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1C2DE0]/10 text-[#1C2DE0]"
                            aria-hidden="true"
                          >
                            <LuCheck className="h-3 w-3 stroke-[2.6]" />
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {exp.skills.map((skill) => (
                        <span
                          key={`${exp.id}-${skill}`}
                          className="rounded-lg border border-[#080D24]/10 bg-[#F1F4FA] px-2.5 py-1 text-xs font-semibold text-[#080D24]/85"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
