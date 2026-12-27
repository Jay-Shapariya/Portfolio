// Plain mutable state read inside R3F useFrame (never triggers React re-renders per frame).
export const sceneState = {
  section: "hero", // hero | assemble | apps | stack | contact | other
  explode: 0,
  teardown: false,
  heroScrollT: 0, // 0 at top of hero, 1 when reaching about
  aboutToAppsT: 1, // 0 at About slot, 1 at Apps slot
  heroEntered: false,
  assembleProgress: 0,
  hotReloadFlash: 0,
  activeAppIndex: 0,
  appTransition: 0,
  slideIndex: 0,
  hoveredLayer: null,
  selectedLayer: "profile",
  stackLayerIndex: 0,
  stackDragY: 0,
  stackDragX: 0,
  backdropHex: "#2436E8",
  textTone: "light",
  contactName: "",
  contactSubject: "",
  contactMessage: "",
  contactStatus: "idle", // idle | sending | success | error
  fps: 60,
  pointerX: 0,
  pointerY: 0,
  dragRotationY: 0,
  dragRotationX: 0,
  draggingHero: false,
  stageVisible: true,
  heroSlotRect: null,
  assembleSlotRect: null,
  appsSlotRect: null,
  stackSlotRect: null,
  contactSlotRect: null,
  // Direct DOM refs updated in useFrame for 0-re-render teardown leader lines
  teardownLabelRefs: null,
};
