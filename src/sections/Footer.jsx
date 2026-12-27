import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { LuMail } from "react-icons/lu";
import { profile } from "../data/profile";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      data-nav-tone="light"
      className="relative z-10 border-t border-white/10 bg-[#0C1030] pb-[calc(76px+env(safe-area-inset-bottom))] pt-6 text-white md:pb-6"
    >
      <div className="studio-container">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
            <span className="font-display text-lg font-bold tracking-tight">
              {profile.name}
            </span>
            <span className="text-xs text-white/65">
              {profile.role} · {profile.city}
            </span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium"
          >
            <a href="#hero" className="text-white/70 no-underline hover:text-white">
              Home
            </a>
            <a href="#about" className="text-white/70 no-underline hover:text-white">
              About
            </a>
            <a href="#apps" className="text-white/70 no-underline hover:text-white">
              Apps
            </a>
            <a href="#all-apps" className="text-white/70 no-underline hover:text-white">
              All Apps
            </a>
            <a href="#stack" className="text-white/70 no-underline hover:text-white">
              Stack
            </a>
            <a href="#experience" className="text-white/70 no-underline hover:text-white">
              Experience
            </a>
            <a href="#education" className="text-white/70 no-underline hover:text-white">
              Education
            </a>
            <a href="#contact" className="text-white/70 no-underline hover:text-white">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email Jay Shapariya"
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/15 text-white/85 no-underline hover:bg-white/10 hover:text-white"
            >
              <LuMail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/15 text-white/85 no-underline hover:bg-white/10 hover:text-white"
            >
              <FaLinkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="pressable inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/15 text-white/85 no-underline hover:bg-white/10 hover:text-white"
            >
              <FaGithub className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-4 border-t border-white/10 pt-3.5 text-xs text-white/55">
          © {year} {profile.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
