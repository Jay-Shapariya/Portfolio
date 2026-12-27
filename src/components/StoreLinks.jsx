import { SiApple, SiGithub, SiGoogleplay } from "react-icons/si";
import { LuExternalLink, LuUsers } from "react-icons/lu";
import { trackEvent } from "../hooks/useAnalytics";

function GooglePlayLogo({ compact }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={compact ? "h-4 w-4 shrink-0" : "h-5 w-5 shrink-0"}
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M3.609 1.814L13.792 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.434V3.248c0-.553.226-1.054.609-1.434z"
      />
      <path
        fill="#34A853"
        d="M17.203 8.59L13.792 12l3.411 3.41 3.854-2.187a1.4 1.4 0 0 0 0-2.446L17.203 8.59z"
      />
      <path
        fill="#FBBC04"
        d="M3.609 22.186L13.792 12l3.411 3.41-11.577 6.567c-.727.412-1.586.447-2.017.209z"
      />
      <path
        fill="#EA4335"
        d="M17.203 8.59L5.626 2.023C4.899 1.61 4.04 1.576 3.609 1.814L13.792 12l3.411-3.41z"
      />
    </svg>
  );
}

function FigmaLogo({ compact }) {
  return (
    <svg
      viewBox="0 0 38 57"
      className={compact ? "h-4 w-4 shrink-0" : "h-5 w-5 shrink-0"}
      aria-hidden="true"
    >
      <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
      <path
        fill="#0ACF83"
        d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"
      />
      <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
      <path
        fill="#F24E1E"
        d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"
      />
      <path
        fill="#A259FF"
        d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"
      />
    </svg>
  );
}

function isIconOnlyKind(kind) {
  return kind === "play" || kind === "app" || kind === "code" || kind === "figma";
}

function renderLogo(kind, compact) {
  const iconCls = compact ? "h-4 w-4 shrink-0" : "h-5 w-5 shrink-0";
  switch (kind) {
    case "play":
      return <GooglePlayLogo compact={compact} />;
    case "app":
      return <SiApple className={`${iconCls} text-[#080D24]`} aria-hidden="true" />;
    case "code":
      return <SiGithub className={`${iconCls} text-[#080D24]`} aria-hidden="true" />;
    case "figma":
      return <FigmaLogo compact={compact} />;
    case "testing":
      return <SiGoogleplay className="h-4 w-4 shrink-0" aria-hidden="true" />;
    case "group":
      return <LuUsers className="h-4 w-4 shrink-0" aria-hidden="true" />;
    default:
      return <LuExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
}

export default function StoreLinks({
  projectTitle,
  links,
  tone = "dark",
  prefix,
  compact = false,
  showLabels = false,
  className = "",
}) {
  const isLight = tone === "light";

  const logoButtonClass = isLight
    ? "bg-white text-[#080D24] border-white/80 hover:bg-[#F1F4FA] shadow-sm"
    : "bg-[#F1F4FA] text-[#080D24] border-[#080D24]/15 hover:border-[#1C2DE0] hover:bg-white";

  const textButtonPrimary = isLight
    ? "bg-white text-[#080D24] border-white/80 hover:bg-[#F1F4FA]"
    : "bg-[#080D24] text-white border-[#080D24] hover:bg-[#1a2252]";

  const textButtonSecondary = isLight
    ? "bg-white/10 text-white border-white/35 hover:bg-white/20"
    : "bg-transparent text-[#0C1030] border-[#0C1030]/30 hover:bg-[#0C1030]/[0.08]";

  const groupClass = prefix
    ? `inline-flex items-center gap-2 rounded-[16px] border px-2.5 py-1.5 ${
        isLight
          ? "border-white/25 bg-white/10 text-white backdrop-blur-md"
          : "border-[#080D24]/15 bg-white/60 text-[#080D24]"
      }`
    : "flex flex-wrap items-center gap-2";

  return (
    <div className={`${groupClass} ${className}`}>
      {prefix && (
        <span className="pl-1 pr-0.5 text-xs font-semibold whitespace-nowrap">
          {prefix}
        </span>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {links.map((link, index) => {
          const iconOnly = !showLabels && (isIconOnlyKind(link.kind) || compact);
          const displayLabel =
            link.kind === "play"
              ? "Google Play"
              : link.kind === "app"
                ? "App Store"
                : link.label;
          const accessibleLabel = `${projectTitle} — ${displayLabel}`;

          return (
            <a
              key={`${projectTitle}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={accessibleLabel}
              title={accessibleLabel}
              onClick={() =>
                trackEvent("project_link_click", {
                  project: projectTitle,
                  link_label: displayLabel,
                  url: link.url,
                })
              }
              className={
                iconOnly
                  ? `pressable inline-flex ${
                      compact ? "h-10 w-10 rounded-[11px]" : "h-12 w-12 rounded-[14px]"
                    } items-center justify-center border no-underline ${logoButtonClass}`
                  : `pressable inline-flex min-h-[44px] items-center gap-2 rounded-[14px] border px-4 py-2 text-sm font-semibold no-underline ${
                      showLabels && (link.kind === "play" || link.kind === "app")
                        ? logoButtonClass
                        : index === 0
                          ? textButtonPrimary
                          : textButtonSecondary
                    }`
              }
            >
              {renderLogo(link.kind, compact)}
              {iconOnly ? (
                <span className="sr-only">{accessibleLabel}</span>
              ) : (
                <span>{displayLabel}</span>
              )}
            </a>
          );
        })}
      </div>
    </div>
  );
}
