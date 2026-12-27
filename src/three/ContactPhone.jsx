import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import Device from "./Device";
import { createContactScreenTexture } from "./textures";
import { profile } from "../data/profile";
import { sceneState } from "../store/scene";

export default function ContactPhone() {
  const rootRef = useRef(null);
  const avatarRef = useRef(null);
  const lastDrawRef = useRef(0);
  const lastKeyRef = useRef("");
  const { viewport, size } = useThree();

  const bundle = useMemo(
    () =>
      createContactScreenTexture({
        name: sceneState.contactName,
        subject: sceneState.contactSubject,
        message: sceneState.contactMessage,
        status: sceneState.contactStatus,
      }),
    []
  );

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (active) {
        avatarRef.current = img;
        bundle.update(
          {
            name: sceneState.contactName,
            subject: sceneState.contactSubject,
            message: sceneState.contactMessage,
            status: sceneState.contactStatus,
          },
          img
        );
      }
    };
    img.src = profile.avatar || profile.portrait;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) {
          bundle.update(
            {
              name: sceneState.contactName,
              subject: sceneState.contactSubject,
              message: sceneState.contactMessage,
              status: sceneState.contactStatus,
            },
            avatarRef.current
          );
        }
      });
    }
    return () => {
      active = false;
      bundle.dispose();
    };
  }, [bundle]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = rootRef.current;
    if (!group) return;

    const slot = sceneState.contactSlotRect;
    if (slot && slot.width > 0 && slot.height > 0) {
      const cxPx = slot.left + slot.width / 2;
      const cyPx = slot.top + slot.height / 2;
      const slotWorldW = (slot.width / size.width) * viewport.width;
      const slotWorldH = (slot.height / size.height) * viewport.height;
      const nx = (cxPx / size.width - 0.5) * viewport.width;
      const ny = -(cyPx / size.height - 0.5) * viewport.height;
      const targetScale = Math.min(
        1.0,
        Math.max(0.56, Math.min(slotWorldW / 1.4, slotWorldH / 2.35))
      );
      easing.damp3(group.position, [nx, ny, 0], 0.22, dt);
      easing.damp3(
        group.scale,
        [targetScale, targetScale, targetScale],
        0.22,
        dt
      );
    }

    const idleY = Math.sin(state.clock.elapsedTime * 0.72) * 0.045;
    easing.dampE(
      group.rotation,
      [
        0.04 + sceneState.pointerY * 0.1,
        -0.18 + idleY + sceneState.pointerX * 0.14,
        0,
      ],
      0.25,
      dt
    );

    const now = performance.now();
    if (now - lastDrawRef.current >= 90) {
      const key = `${sceneState.contactName}|${sceneState.contactSubject}|${sceneState.contactMessage}|${sceneState.contactStatus}`;
      if (key !== lastKeyRef.current) {
        lastKeyRef.current = key;
        lastDrawRef.current = now;
        bundle.update(
          {
            name: sceneState.contactName,
            subject: sceneState.contactSubject,
            message: sceneState.contactMessage,
            status: sceneState.contactStatus,
          },
          avatarRef.current
        );
      }
    }
  });

  return (
    <group ref={rootRef} position={[1.4, 0, 0]} rotation={[0.04, -0.18, 0]}>
      <Device
        variant="phone"
        screenTexture={bundle.texture}
        bodyColor="#141B3E"
        frameTint="#5C6AA8"
      />
    </group>
  );
}
