import { useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * Lightweight CSS 3D pointer-tilt panel (no extra WebGL canvas).
 */
export default function TiltPanel({
  children,
  className = "",
  maxTilt = 7,
  style = {},
}) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMove = (e) => {
    if (reduced || !ref.current || e.pointerType === "touch") return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * maxTilt * 2,
      ry: px * maxTilt * 2,
      active: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={className}
      style={{
        perspective: "1100px",
        ...style,
      }}
    >
      <div
        className="h-full w-full"
        style={{
          transform: reduced
            ? "none"
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${
                tilt.active ? 8 : 0
              }px)`,
          transition: tilt.active
            ? "transform 120ms ease-out"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
          willChange: reduced ? "auto" : "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}
