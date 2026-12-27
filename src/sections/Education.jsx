import { motion } from "framer-motion";
import {
  LuCalendar,
  LuCheck,
  LuGraduationCap,
  LuMapPin,
} from "react-icons/lu";
import { education } from "../data/experience";

export default function Education() {
  return (
    <section
      id="education"
      data-nav-tone="light"
      className="relative overflow-hidden bg-[#060A1D] py-24 text-white md:py-32"
      style={{
        backgroundImage:
          "radial-gradient(50% 50% at 82% 40%, rgba(28, 45, 224, 0.28) 0%, rgba(6, 10, 29, 0) 70%), radial-gradient(38% 38% at 15% 75%, rgba(0, 229, 255, 0.14) 0%, rgba(6, 10, 29, 0) 70%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 studio-grid-dark opacity-55"
      />

      <div className="studio-container relative z-10">
        <div className="max-w-[56ch]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-3.5 py-1.5 font-mono text-xs font-medium text-[#00E5FF]">
            <LuGraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EDUCATION</span>
          </span>
          <h2 className="display-section mt-4 text-white">
            Academic foundation
          </h2>
          <p className="mt-4 text-white/75">
            The computer science core, human-computer interaction focus, and
            hands-on engineering projects that launched my mobile career.
          </p>
        </div>

        <div className="mt-12 space-y-6">
          {education.map((edu, index) => (
            <motion.article
              key={edu.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.55,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-[28px] border border-white/15 bg-white/[0.045] p-6 backdrop-blur-xl sm:p-9"
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] border border-[#00E5FF]/30 bg-gradient-to-br from-[#1C2DE0]/50 to-[#00E5FF]/20 text-[#00E5FF]"
                  >
                    <LuGraduationCap className="h-7 w-7" />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                      {edu.degree}
                    </h3>
                    <p className="mt-1.5 text-base font-semibold text-[#00E5FF] sm:text-lg">
                      {edu.institution}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                  <div className="inline-flex items-center gap-2 rounded-[12px] border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white sm:text-sm">
                    <LuCalendar
                      className="h-4 w-4 text-[#00E5FF]"
                      aria-hidden="true"
                    />
                    <span>{edu.dates}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-white/65 sm:text-sm">
                    <LuMapPin
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{edu.location}</span>
                  </div>
                </div>
              </div>

              <ul className="mt-7 grid grid-cols-1 gap-4 border-t border-white/12 pt-7 md:grid-cols-2">
                {edu.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[16px] border border-white/8 bg-[#060A1D]/55 p-4 text-sm leading-relaxed text-white/80 sm:text-[0.95rem]"
                  >
                    <span
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3DDC84]/15 text-[#3DDC84]"
                      aria-hidden="true"
                    >
                      <LuCheck className="h-3 w-3 stroke-[2.6]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-2">
                {edu.focusAreas.map((area) => (
                  <span
                    key={`${edu.id}-${area}`}
                    className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/85"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
