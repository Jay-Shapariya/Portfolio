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
  const dropProgressRef = useRef(0);
  const placedRef = useRef(false);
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
      const slotBottom = slot.top + slot.height;
      const inView = slotBottom > 0 && slot.top < size.height * 0.96;
      group.visible = inView;
      if (!inView) return;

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
      if (!placedRef.current) {
        group.position.set(nx, ny, 0);
        group.scale.set(targetScale, targetScale, targetScale);
        placedRef.current = true;
      } else {
        easing.damp3(group.position, [nx, ny, 0], 0.22, dt);
        easing.damp3(
          group.scale,
          [targetScale, targetScale, targetScale],
          0.22,
          dt
        );
      }
    } else {
      group.visible = false;
      return;
    }

    const idleY = Math.sin(state.clock.elapsedTime * 0.72) * 0.018;
    easing.dampE(
      group.rotation,
      [
        0.02 + sceneState.pointerY * 0.025,
        -0.08 + idleY + sceneState.pointerX * 0.025,
        0,
      ],
      0.25,
      dt
    );

    const isSuccess = sceneState.contactStatus === "success";
    if (isSuccess && dropProgressRef.current < 1) {
      dropProgressRef.current = Math.min(1, dropProgressRef.current + dt * 2.4);
    } else if (!isSuccess) {
      dropProgressRef.current = 0;
    }

    const now = performance.now();
    const dropKey = isSuccess ? Math.round(dropProgressRef.current * 40) : 0;
    if (now - lastDrawRef.current >= (isSuccess && dropProgressRef.current < 1 ? 16 : 90)) {
      const key = `${sceneState.contactName}|${sceneState.contactSubject}|${sceneState.contactMessage}|${sceneState.contactStatus}|${dropKey}`;
      if (key !== lastKeyRef.current) {
        lastKeyRef.current = key;
        lastDrawRef.current = now;
        bundle.update(
          {
            name: sceneState.contactName,
            subject: sceneState.contactSubject,
            message: sceneState.contactMessage,
            status: sceneState.contactStatus,
            dropProgress: dropProgressRef.current,
          },
          avatarRef.current
        );
      }
    }
  });

  return (
    <group
      ref={rootRef}
      visible={false}
      position={[0, 0, 0]}
      rotation={[0.04, -0.18, 0]}
    >
      <Device
        variant="phone"
        screenTexture={bundle.texture}
        bodyColor="#141B3E"
        frameTint="#5C6AA8"
      />
    </group>
  );
}
