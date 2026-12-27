import { useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * Lightweight CSS 3D pointer-tilt panel with dynamic specular glass glare.
 */
export default function TiltPanel({
  children,
  className = "",
  maxTilt = 7,
  glare = true,
  style = {},
}) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    active: false,
  });

  const handleMove = (e) => {
    if (reduced || !ref.current || e.pointerType === "touch") return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: -(py - 0.5) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={className}
      style={{
        perspective: "1200px",
        ...style,
      }}
    >
      <div
        className="relative h-full w-full"
        style={{
          transform: reduced
            ? "none"
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${
                tilt.active ? 10 : 0
              }px)`,
          transition: tilt.active
            ? "transform 110ms ease-out"
            : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
          willChange: reduced ? "auto" : "transform",
        }}
      >
        {children}
        {glare && !reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 60%)`,
            }}
          />
        )}
      </div>
    </div>
  );
}
