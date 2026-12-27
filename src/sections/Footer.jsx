import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuMail } from "react-icons/lu";
import { profile } from "../data/profile";

export default function Footer({ onVersionTap, devMode = false }) {
  const year = new Date().getFullYear();

  return (
    <footer
      data-nav-tone="light"
      className="bg-[#0C1030] pb-[calc(88px+env(safe-area-inset-bottom))] pt-14 text-white md:pb-14"
    >
      <div className="studio-container">
        <div className="flex flex-col gap-8 border-b border-white/15 pb-10 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-display text-2xl font-bold">{profile.name}</div>
            <p className="mt-1 text-sm text-white/75">
              {profile.role} · {profile.location}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
          >
            <a href="#apps" className="text-white/80 no-underline hover:text-white">
              Apps
            </a>
            <a href="#stack" className="text-white/80 no-underline hover:text-white">
              Stack
            </a>
            <a
              href="#experience"
              className="text-white/80 no-underline hover:text-white"
            >
              Experience
            </a>
            <a
              href="#contact"
              className="text-white/80 no-underline hover:text-white"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email Jay Shapariya"
              className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/20 text-white no-underline hover:bg-white/10"
            >
              <LuMail className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/20 text-white no-underline hover:bg-white/10"
            >
              <FaLinkedin className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/20 text-white no-underline hover:bg-white/10"
            >
              <FaGithub className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-sm text-white/70 sm:flex-row sm:items-center">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <button
            type="button"
            onClick={onVersionTap}
            className={`pressable min-h-[44px] rounded-[12px] px-3 font-mono text-xs ${
              devMode
                ? "border border-[#FF3D7F] bg-[#FF3D7F]/15 text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            {profile.version}
          </button>
        </div>
      </div>
    </footer>
  );
}
