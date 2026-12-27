import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { LuCalendar, LuCheck, LuGraduationCap } from "react-icons/lu";
import { education, experiences } from "../data/experience";
import { getExperience } from "../utils/experience";

function DepthCard({ index, total, progress, children, id }) {
  const start = index / Math.max(1, total);
  const end = Math.min(1, start + 0.35);

  // Each previous card tilts back and shrinks slightly as newer cards slide over it.
  // Keep cards 100% opaque so text on underlying cards never bleeds through.
  const scale = useTransform(progress, [start, end, 1], [1, 1, 1 - (total - 1 - index) * 0.032]);
  const rotateX = useTransform(progress, [start, end, 1], [0, 0, -Math.min(5, (total - 1 - index) * 1.4)]);

  return (
    <div
      id={id}
      className="sticky scroll-mt-20"
      style={{
        top: `${80 + index * 16}px`,
        zIndex: index + 1,
        perspective: "1200px",
      }}
    >
      <motion.article
        style={{
          scale,
          rotateX,
          transformOrigin: "center top",
        }}
        className="rounded-[24px] border border-[#0C1030]/10 bg-white p-6 text-[#0C1030] shadow-[0_-8px_30px_rgba(12,16,48,0.08),0_18px_40px_-20px_rgba(12,16,48,0.22)] sm:p-7"
      >
        {children}
      </motion.article>
    </div>
  );
}

export default function Releases() {
  const stackRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });
  const exp = getExperience();
  const edu = education[0];
  const total = experiences.length + (edu ? 1 : 0);

  return (
    <section
      id="experience"
      data-nav-tone="dark"
      className="relative scroll-mt-16 overflow-x-clip bg-transparent py-16 text-[#0C1030] md:py-20"
    >
      <div className="studio-container relative z-10">
        <div className="max-w-[54ch]">
          <h2 className="display-section text-[#0C1030]">Experience</h2>
          <p className="mt-2 text-[#0C1030]/75">
            {exp.label} years of full-time mobile development.
          </p>
        </div>

        <div ref={stackRef} className="mt-10 space-y-8 pb-6">
          {experiences.map((item, index) => (
            <DepthCard
              key={item.id}
              index={index}
              total={total}
              progress={scrollYProgress}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-bold leading-tight text-[#0C1030]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-base font-semibold text-[#2436E8]">
                    {item.company}
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 self-start rounded-[12px] border border-[#0C1030]/10 bg-[#EEF1F8] px-3 py-1.5 text-sm font-semibold text-[#0C1030]">
                  <LuCalendar
                    className="h-4 w-4 text-[#2436E8]"
                    aria-hidden="true"
                  />
                  <span>{item.dates}</span>
                </div>
              </div>

              <ul className="mt-4 space-y-2 border-t border-[#0C1030]/10 pt-4">
                {item.highlights.map((bullet, bIdx) => (
                  <li
                    key={bIdx}
                    className="flex items-start gap-2.5 text-[0.95rem] leading-relaxed text-[#0C1030]/[0.82]"
                  >
                    <span
                      className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2436E8]/10 text-[#2436E8]"
                      aria-hidden="true"
                    >
                      <LuCheck className="h-3 w-3 stroke-[2.6]" />
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-2">
                {item.skills.slice(0, 4).map((skill) => (
                  <span
                    key={`${item.id}-${skill}`}
                    className="rounded-lg bg-[#EEF1F8] px-2.5 py-1 text-xs font-semibold text-[#0C1030]/85"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </DepthCard>
          ))}

          {/* Education: compact tilting card as the last item of the same stack */}
          {edu && (
            <DepthCard
              id="education"
              index={experiences.length}
              total={total}
              progress={scrollYProgress}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#2436E8]/10 text-[#2436E8]"
                  >
                    <LuGraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#2436E8]">
                      Education
                    </div>
                    <h3 className="font-display text-xl font-bold leading-tight text-[#0C1030] sm:text-2xl">
                      {edu.degree}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[#0C1030]/75">
                      {edu.institution}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 self-start rounded-[12px] border border-[#0C1030]/10 bg-[#EEF1F8] px-3 py-1.5 text-sm font-semibold text-[#0C1030]">
                  <LuCalendar
                    className="h-4 w-4 text-[#2436E8]"
                    aria-hidden="true"
                  />
                  <span>{edu.dates}</span>
                </div>
              </div>

              <ul className="mt-4 space-y-2 border-t border-[#0C1030]/10 pt-4">
                {edu.highlights.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[0.95rem] leading-relaxed text-[#0C1030]/[0.82]"
                  >
                    <span
                      className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3DDC84]/15 text-[#0B6B38]"
                      aria-hidden="true"
                    >
                      <LuCheck className="h-3 w-3 stroke-[2.6]" />
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </DepthCard>
          )}
        </div>
      </div>
    </section>
  );
}
