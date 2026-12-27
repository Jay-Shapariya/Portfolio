import { releases } from "../data/experience";

export default function Releases() {
  return (
    <section
      id="experience"
      data-nav-tone="dark"
      className="bg-[#EEF1F8] py-20 text-[#0C1030] md:py-28"
    >
      <div className="studio-container">
        <div className="max-w-[54ch]">
          <h2 className="display-section text-[#0C1030]">Release history</h2>
          <p className="mt-4 text-[#0C1030]/80">
            Four releases and one foundation, newest first.
          </p>
        </div>

        <div
          className="mt-12 space-y-6 pb-8"
          style={{ perspective: "1400px" }}
        >
          {releases.map((release, index) => (
            <article
              key={release.version}
              className="md:sticky rounded-[28px] border border-[#0C1030]/10 bg-white p-6 text-[#0C1030] sm:p-8"
              style={{
                top: `${84 + index * 22}px`,
                zIndex: index + 1,
                boxShadow: "0 -10px 30px rgba(12, 16, 48, 0.05)",
                transform: `translateZ(${index * 4}px)`,
              }}
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                    {release.role}
                  </h3>
                  <p className="mt-1 text-base font-medium text-[#2436E8]">
                    {release.company}
                  </p>
                </div>

                <div className="text-sm text-[#0C1030]/75 md:text-right">
                  <div className="font-semibold text-[#0C1030]">
                    {release.dates}
                  </div>
                  <div className="mt-0.5">{release.location}</div>
                </div>
              </div>

              <div className="mt-6 border-t border-[#0C1030]/10 pt-5">
                <h4 className="font-sans text-sm font-semibold text-[#0C1030]">
                  What changed
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {release.changes.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-3 text-[#0C1030]/80"
                    >
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2436E8]"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-2">
                  {release.skills.map((skill) => (
                    <span
                      key={`${release.version}-${skill}`}
                      className="rounded-lg bg-[#EEF1F8] px-2.5 py-1 text-xs font-medium text-[#0C1030]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
