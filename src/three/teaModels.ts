import * as THREE from 'three';

export const TRAY_SURFACE_Y = 0.036;
export const TEA_SET_SCALE = 0.34;
export const TEA_SET_ORIGIN_Z = 0.12;

export interface TeaVesselHandles {
  root: THREE.Group;
  ceramicGroup: THREE.Group;
  ceramicBodyMat: THREE.MeshStandardMaterial;
  ceramicHandleMat: THREE.MeshStandardMaterial;
  saucerMesh: THREE.Mesh;
  chawanGroup: THREE.Group;
  chawanBodyMat: THREE.MeshStandardMaterial;
  chawanRimMat: THREE.MeshStandardMaterial;
  kintsugiSeam: THREE.Mesh;
  glassGroup: THREE.Group;
  liquidGroup: THREE.Group;
  liquidMesh: THREE.Mesh;
  liquidMaterial: THREE.MeshStandardMaterial;
  leavesGroup: THREE.Group;
  leafMeshes: THREE.Mesh[];
  leafMaterial: THREE.MeshStandardMaterial;
  iceGroup: THREE.Group;
  iceCubes: THREE.Mesh[];
  lemonGroup: THREE.Group;
  honeyGroup: THREE.Group;
  osmanthusGroup: THREE.Group;
  strawberryGroup: THREE.Group;
  brownSugarGroup: THREE.Group;
  cinnamonGroup: THREE.Group;
  milkFoamGroup: THREE.Group;
  mintGroup: THREE.Group;
  clickProxy: THREE.Mesh;
}

export interface KettleHandles {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  streamMesh: THREE.Mesh;
  clickProxy: THREE.Mesh;
}

export interface ChasenHandles {
  root: THREE.Group;
  whiskGroup: THREE.Group;
  caddyGroup: THREE.Group;
  chashakuGroup: THREE.Group;
}

export interface EquipmentRigHandles {
  root: THREE.Group;
  frotherSet: THREE.Group;
  frotherWand: THREE.Group;
  clayTeapotSet: THREE.Group;
  strainerSet: THREE.Group;
  herbalInfuserSet: THREE.Group;
  coldDripSet: THREE.Group;
  coldDripDrop: THREE.Mesh;
  bambooKettleSet: THREE.Group;
  kyusuPotSet: THREE.Group;
  siphonBrewerSet: THREE.Group;
  samovarUrnSet: THREE.Group;
}

export interface ShopMenuBoardHandles {
  root: THREE.Group;
  clickProxies: THREE.Mesh[];
}

export interface BambooStalkBase {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  phase: number;
}

export interface DropParticleSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  scale: number;
  phase: number;
}

export interface ShopAtmosphereAndAppliancesHandles {
  root: THREE.Group;
  bambooInstanced: THREE.InstancedMesh;
  bambooBases: BambooStalkBase[];
  rainInstanced: THREE.InstancedMesh;
  rainSeeds: DropParticleSeed[];
  leavesInstanced: THREE.InstancedMesh;
  leafSeeds: DropParticleSeed[];
  washerGroup: THREE.Group;
  washerCabinetGroup: THREE.Group;
  washerDrumGroup: THREE.Group;
  washerLaundryGroup: THREE.Group;
  washerPowerLedMat: THREE.MeshStandardMaterial;
  washerCycleLedMat: THREE.MeshStandardMaterial;
  washerDrumGlowMat: THREE.MeshStandardMaterial;
  fanGroup: THREE.Group;
  fanOscillateGroup: THREE.Group;
  fanBladesGroup: THREE.Group;
  fanButtonMat: THREE.MeshStandardMaterial;
}

function makeContactShadow(
  size: number,
  shadowTex: THREE.CanvasTexture,
  opacity = 0.45,
): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      opacity,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  return m;
}

export function createTeaTableEnvironment(
  woodTex: THREE.CanvasTexture,
  walnutTex: THREE.CanvasTexture,
  matTex: THREE.CanvasTexture,
  ceramicTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  kitchenTileTex: THREE.CanvasTexture,
  shopSignTex: THREE.CanvasTexture,
  compactMode = false,
  ultraCompact = false,
): THREE.Group {
  const envGroup = new THREE.Group();
  const SHOP_FLOOR_Y = -0.78;

  // 1. Cedar Tea Countertop (y = -0.22 to 0, sized with walkable aisles all around)
  const tableGeo = new THREE.BoxGeometry(6.4, 0.22, 2.45);
  const tableMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.62,
    metalness: 0.02,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.set(0, -0.11, 0.05);
  table.receiveShadow = true;
  envGroup.add(table);

  // Subtle front edge bevel moulding
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x5c422c,
    roughness: 0.45,
    metalness: 0.05,
  });
  const frontTrim = new THREE.Mesh(
    new THREE.BoxGeometry(6.44, 0.06, 0.08),
    trimMat,
  );
  frontTrim.position.set(0, -0.02, 1.28);
  envGroup.add(frontTrim);

  // Counter Cabinet Apron & Support Pillars down to Shop Floor (y = -0.78..-0.22)
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.68,
    metalness: 0.02,
  });
  const counterBase = new THREE.Mesh(
    new THREE.BoxGeometry(5.95, 0.56, 2.05),
    walnutMat,
  );
  counterBase.position.set(0, -0.50, 0.05);
  counterBase.receiveShadow = true;
  envGroup.add(counterBase);

  // Vertical slatted paneling across both customer & tea-master sides
  const slatGeo = new THREE.BoxGeometry(0.12, 0.50, 0.04);
  const slatCount = ultraCompact ? 6 : 9;
  for (let i = 0; i < slatCount; i++) {
    const t = i / (slatCount - 1) - 0.5;
    const slatBack = new THREE.Mesh(slatGeo, trimMat);
    slatBack.position.set(t * 5.2, -0.50, -0.98);
    const slatFront = new THREE.Mesh(slatGeo, trimMat);
    slatFront.position.set(t * 5.2, -0.50, 1.08);
    envGroup.add(slatBack, slatFront);
  }

  // 2. Hand-Sized Woven Bamboo Tea Tray (grounded at y = 0, top surface at TRAY_SURFACE_Y = 0.036)
  const trayGroup = new THREE.Group();
  trayGroup.position.set(0, 0, TEA_SET_ORIGIN_Z);
  const trayFloor = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.026, 0.90),
    new THREE.MeshStandardMaterial({
      map: matTex,
      roughness: 0.85,
      metalness: 0,
    }),
  );
  trayFloor.position.y = 0.023;
  trayFloor.receiveShadow = true;
  trayGroup.add(trayFloor);

  const railMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const railH = 0.048;
  const railT = 0.038;
  const backRail = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, railH, railT),
    railMat,
  );
  backRail.position.set(0, railH / 2, -0.45);
  backRail.castShadow = !compactMode;
  backRail.receiveShadow = true;

  const frontRail = backRail.clone();
  frontRail.position.z = 0.45;

  const leftRail = new THREE.Mesh(
    new THREE.BoxGeometry(railT, railH, 0.938),
    railMat,
  );
  leftRail.position.set(-0.76, railH / 2, 0);
  leftRail.castShadow = !compactMode;
  leftRail.receiveShadow = true;

  const rightRail = leftRail.clone();
  rightRail.position.x = 0.76;

  trayGroup.add(backRail, frontRail, leftRail, rightRail);

  // Brass corner brackets for craft detail (shared geometry)
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89d54,
    metalness: 0.85,
    roughness: 0.25,
  });
  const bracketGeo = new THREE.BoxGeometry(0.058, 0.052, 0.058);
  const cornerPositions: [number, number][] = [
    [-0.76, -0.45],
    [0.76, -0.45],
    [-0.76, 0.45],
    [0.76, 0.45],
  ];
  for (const [cx, cz] of cornerPositions) {
    const bracket = new THREE.Mesh(bracketGeo, brassMat);
    bracket.position.set(cx, 0.026, cz);
    trayGroup.add(bracket);
  }
  envGroup.add(trayGroup);

  // 3. Hand-Sized Decorative Tea Canisters (restored to their original spot on the main counter)
  const canisterColors = [0x3c5844, 0x8b5a3c];
  const canisterSeg = ultraCompact ? 12 : compactMode ? 16 : 24;
  const bodyPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.21, 0.48),
    new THREE.Vector2(0, 0.48),
  ];
  const canisterBodyGeo = new THREE.LatheGeometry(bodyPts, canisterSeg);
  const canisterLidGeo = new THREE.CylinderGeometry(
    0.215,
    0.225,
    0.09,
    ultraCompact ? 10 : compactMode ? 14 : 20,
  );
  const canisterKnobGeo = new THREE.SphereGeometry(
    0.045,
    ultraCompact ? 8 : compactMode ? 10 : 14,
    ultraCompact ? 8 : compactMode ? 10 : 14,
  );
  const canisterLidMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.72,
    metalness: 0.02,
  });

  canisterColors.forEach((col, idx) => {
    const canister = new THREE.Group();
    const xPos = -1.04 - idx * 0.24;
    const zPos = -0.02 + idx * 0.24;

    canister.add(makeContactShadow(0.62, shadowTex, 0.48));

    const body = new THREE.Mesh(
      canisterBodyGeo,
      new THREE.MeshStandardMaterial({
        color: col,
        map: ceramicTex,
        roughness: 0.35,
        metalness: 0.06,
      }),
    );
    body.castShadow = !compactMode;
    body.receiveShadow = true;
    canister.add(body);

    const lid = new THREE.Mesh(canisterLidGeo, canisterLidMat);
    lid.position.y = 0.52;
    lid.castShadow = !compactMode;
    canister.add(lid);

    const knob = new THREE.Mesh(canisterKnobGeo, brassMat);
    knob.position.y = 0.58;
    canister.add(knob);

    canister.scale.setScalar(0.36);
    canister.position.set(xPos, 0, zPos);
    envGroup.add(canister);
  });

  // 4. Small Wooden Tea Shop Architecture (Walkable floor, Plaster & Timber walls, Lattice Window, Open Entry Door)
  const shopGroup = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({
    color: 0xe9e1d2,
    roughness: 0.9,
    metalness: 0,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.65,
    metalness: 0.02,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0xc29e76,
    roughness: 0.72,
    metalness: 0.02,
  });

  // Expanded Walkable Shop Plank Floor (x: -5.45..5.45, z: -3.25..4.95)
  const shopFloor = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 0.08, 8.2),
    floorMat,
  );
  shopFloor.position.set(0, SHOP_FLOOR_Y - 0.04, 0.85);
  shopFloor.receiveShadow = true;
  shopGroup.add(shopFloor);

  // Outdoor stone stepping patio outside the right-side Noren doorway
  const entryStone = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.07, 2.2),
    new THREE.MeshStandardMaterial({color: 0xb9c1b6, roughness: 0.88}),
  );
  entryStone.position.set(6.75, SHOP_FLOOR_Y - 0.045, -1.82);
  shopGroup.add(entryStone);

  // Back Wall (z = -3.15) with Wide Central Lattice Window Opening (-1.85..1.85, y = 0.45..2.52)
  const backWainscot = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 1.24, 0.16),
    timberMat,
  );
  backWainscot.position.set(0, SHOP_FLOOR_Y + 0.62, -3.15);
  shopGroup.add(backWainscot);

  const backWallLeft = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 2.85, 0.16),
    plasterMat,
  );
  backWallLeft.position.set(-3.65, 1.88, -3.15);
  const backWallRight = backWallLeft.clone();
  backWallRight.position.x = 3.65;
  shopGroup.add(backWallLeft, backWallRight);

  const backHeader = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 0.85, 0.16),
    plasterMat,
  );
  backHeader.position.set(0, 2.90, -3.15);
  shopGroup.add(backHeader);

  // Window Sill & Timber Frame
  const windowSill = new THREE.Mesh(
    new THREE.BoxGeometry(3.85, 0.08, 0.28),
    timberMat,
  );
  windowSill.position.set(0, 0.46, -3.12);
  const windowTopBeam = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 0.14, 0.22),
    timberMat,
  );
  windowTopBeam.position.set(0, 2.52, -3.14);
  shopGroup.add(windowSill, windowTopBeam);

  // Slender Lattice Window Mullions framing bamboo outside
  const vMullionGeo = new THREE.BoxGeometry(0.055, 2.02, 0.055);
  for (const mx of [-1.85, -0.92, 0, 0.92, 1.85]) {
    const mullion = new THREE.Mesh(vMullionGeo, timberMat);
    mullion.position.set(mx, 1.49, -3.14);
    shopGroup.add(mullion);
  }
  const hMullionGeo = new THREE.BoxGeometry(3.72, 0.045, 0.045);
  const hBar = new THREE.Mesh(hMullionGeo, timberMat);
  hBar.position.set(0, 1.98, -3.14);
  shopGroup.add(hBar);

  // Left Wall (x = -5.35)
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 4.15, 8.2),
    plasterMat,
  );
  leftWall.position.set(-5.35, 1.28, 0.85);
  shopGroup.add(leftWall);

  // Right Wall (x = 5.35) split cleanly for Open Customer Entrance Doorway (z: -2.48..-1.12)
  const rightWallBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 4.15, 0.78),
    plasterMat,
  );
  rightWallBack.position.set(5.35, 1.28, -2.86);
  const rightWallFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 4.15, 6.1),
    plasterMat,
  );
  rightWallFront.position.set(5.35, 1.28, 1.92);
  const rightDoorHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 1.25, 1.45),
    plasterMat,
  );
  rightDoorHeader.position.set(5.35, 2.72, -1.80);
  shopGroup.add(rightWallBack, rightWallFront, rightDoorHeader);

  // Wooden Doorway Frame around Entrance
  const doorPostGeo = new THREE.BoxGeometry(0.22, 2.86, 0.12);
  const doorPostBack = new THREE.Mesh(doorPostGeo, timberMat);
  doorPostBack.position.set(5.35, 0.65, -2.46);
  const doorPostFront = new THREE.Mesh(doorPostGeo, timberMat);
  doorPostFront.position.set(5.35, 0.65, -1.14);
  const doorLintel = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.14, 1.52),
    timberMat,
  );
  doorLintel.position.set(5.35, 2.12, -1.80);
  shopGroup.add(doorPostBack, doorPostFront, doorLintel);

  // Corner Timber Columns
  const pillarGeo = new THREE.BoxGeometry(0.22, 4.15, 0.22);
  const pillarPositions: [number, number][] = [
    [-5.25, -3.05],
    [5.25, -3.05],
    [-5.25, 0.85],
    [5.25, 0.85],
  ];
  for (const [px, pz] of pillarPositions) {
    const pillar = new THREE.Mesh(pillarGeo, timberMat);
    pillar.position.set(px, 1.28, pz);
    shopGroup.add(pillar);
  }

  // === Tea-Making Kitchen Station moved behind where the player stands (south side, z = 4.86 facing -Z) ===
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(-3.06, 0, 4.86);
  kitchenGroup.rotation.y = Math.PI;

  // Single-sided plaster + walnut backing wall plane (visible from inside, never blocks camera behind)
  const kitchenBackPlaster = new THREE.Mesh(
    new THREE.PlaneGeometry(2.26, 2.75),
    plasterMat,
  );
  kitchenBackPlaster.position.set(0, SHOP_FLOOR_Y + 1.375, -0.01);
  const kitchenBackWainscot = new THREE.Mesh(
    new THREE.PlaneGeometry(2.26, 1.24),
    timberMat,
  );
  kitchenBackWainscot.position.set(0, SHOP_FLOOR_Y + 0.62, -0.005);
  kitchenGroup.add(kitchenBackPlaster, kitchenBackWainscot);

  // Lower Walnut Prep Cabinet & Plinth (grounded cleanly at SHOP_FLOOR_Y = -0.78)
  const cabPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.00, 0.08, 0.38),
    new THREE.MeshStandardMaterial({color: 0x38281c, roughness: 0.85}),
  );
  cabPlinth.position.set(0, SHOP_FLOOR_Y + 0.04, 0.18);
  kitchenGroup.add(cabPlinth);

  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.04, 0.72, 0.42),
    timberMat,
  );
  cabBody.position.set(0, SHOP_FLOOR_Y + 0.44, 0.20);
  cabBody.receiveShadow = true;
  kitchenGroup.add(cabBody);

  // 3 Cabinet Doors with subtle raised trim & brass knobs
  const doorFaceMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0x8d6945,
    roughness: 0.62,
    metalness: 0.03,
  });
  const doorGeo = new THREE.BoxGeometry(0.58, 0.62, 0.025);
  const knobGeo = new THREE.SphereGeometry(0.02, 8, 8);
  for (let d = 0; d < 3; d++) {
    const dx = -0.64 + d * 0.64;
    const door = new THREE.Mesh(doorGeo, doorFaceMat);
    door.position.set(dx, SHOP_FLOOR_Y + 0.44, 0.418);
    const knob = new THREE.Mesh(knobGeo, brassMat);
    knob.position.set(dx + (d === 1 ? -0.20 : 0.20), SHOP_FLOOR_Y + 0.56, 0.445);
    kitchenGroup.add(door, knob);
  }

  // Butcher-block Light Cedar Prep Countertop (y = 0.04)
  const prepTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.10, 0.055, 0.48),
    tableMat,
  );
  prepTop.position.set(0, 0.032, 0.22);
  prepTop.receiveShadow = true;
  kitchenGroup.add(prepTop);

  // Ceramic Cream Subway Tile Backsplash (polygonOffset avoids z-fighting)
  const tileMat = new THREE.MeshStandardMaterial({
    map: kitchenTileTex,
    roughness: 0.28,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const backsplash = new THREE.Mesh(
    new THREE.PlaneGeometry(2.12, 0.88),
    tileMat,
  );
  backsplash.position.set(0, 0.50, 0.005);
  kitchenGroup.add(backsplash);

  const backTrimBar = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.04, 0.045),
    timberMat,
  );
  backTrimBar.position.set(0, 0.94, 0.01);
  kitchenGroup.add(backTrimBar);

  // Compact Prep Sink & Gooseneck Brass Faucet (left side of prep counter)
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc9d0d4,
    metalness: 0.82,
    roughness: 0.26,
  });
  const sinkRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.025, 0.34),
    steelMat,
  );
  sinkRim.position.set(-0.49, 0.064, 0.22);
  const sinkWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.028, 0.26),
    new THREE.MeshStandardMaterial({color: 0x3b4448, roughness: 0.38, metalness: 0.55}),
  );
  sinkWell.position.set(-0.49, 0.066, 0.22);
  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.49, 0.07, 0.05),
    new THREE.Vector3(-0.49, 0.28, 0.06),
    new THREE.Vector3(-0.49, 0.32, 0.18),
    new THREE.Vector3(-0.49, 0.24, 0.22),
  ]);
  const faucet = new THREE.Mesh(
    new THREE.TubeGeometry(faucetCurve, compactMode ? 10 : 14, 0.015, 7, false),
    brassMat,
  );
  const faucetKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.04, 8),
    brassMat,
  );
  faucetKnob.position.set(-0.37, 0.09, 0.06);
  kitchenGroup.add(sinkRim, sinkWell, faucet, faucetKnob);

  // Compact Tea Kettle Warmer Stove + Spare Copper Kettle (right side of prep counter)
  const stoveBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.045, 0.34),
    new THREE.MeshStandardMaterial({color: 0x2a2e30, roughness: 0.48, metalness: 0.45}),
  );
  stoveBody.position.set(0.51, 0.08, 0.22);
  const stoveGlowMat = new THREE.MeshStandardMaterial({
    color: 0x5c3024,
    emissive: 0xff7a33,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  envGroup.userData.stoveGlowMat = stoveGlowMat;
  const burnerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.012, 6, compactMode ? 14 : 20),
    stoveGlowMat,
  );
  burnerRing.rotation.x = Math.PI / 2;
  burnerRing.position.set(0.51, 0.106, 0.22);
  const spareKettleBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, compactMode ? 12 : 16, compactMode ? 10 : 14),
    new THREE.MeshStandardMaterial({color: 0xb66a3c, metalness: 0.78, roughness: 0.28}),
  );
  spareKettleBody.scale.set(1, 0.78, 1);
  spareKettleBody.position.set(0.51, 0.18, 0.22);
  const spareKettleLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.02, 10),
    brassMat,
  );
  spareKettleLid.position.set(0.51, 0.27, 0.22);
  kitchenGroup.add(stoveBody, burnerRing, spareKettleBody, spareKettleLid);

  // Prep Station Cutting Board & Small Ceramic Pitcher (center)
  const cuttingBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.022, 0.22),
    new THREE.MeshStandardMaterial({map: woodTex, color: 0xd0a97a, roughness: 0.74}),
  );
  cuttingBoard.position.set(0, 0.07, 0.24);
  const prepPitcher = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.07, 0.15, compactMode ? 10 : 14),
    new THREE.MeshStandardMaterial({color: 0xeae5da, map: ceramicTex, roughness: 0.34}),
  );
  prepPitcher.position.set(0, 0.155, 0.20);
  kitchenGroup.add(cuttingBoard, prepPitcher);

  // Lower Two-Tier Wooden Open Shelves (realistic reaching height: y = 0.94 and y = 1.46)
  const shelfGeo = new THREE.BoxGeometry(1.98, 0.045, 0.28);
  const shelfLower = new THREE.Mesh(shelfGeo, timberMat);
  shelfLower.position.set(0, 0.94, 0.13);
  const shelfUpper = new THREE.Mesh(shelfGeo, timberMat);
  shelfUpper.position.set(0, 1.46, 0.13);
  kitchenGroup.add(shelfLower, shelfUpper);

  const bracketPostGeo = new THREE.BoxGeometry(0.045, 0.72, 0.22);
  for (const bx of [-0.86, 0, 0.86]) {
    const bPost = new THREE.Mesh(bracketPostGeo, timberMat);
    bPost.position.set(bx, 1.15, 0.10);
    kitchenGroup.add(bPost);
  }

  // Subtle warm LED under-shelf strip (zero dynamic light cost on Mali GPUs)
  const kitchenGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d0,
    emissive: 0xffc978,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  envGroup.userData.kitchenGlowMat = kitchenGlowMat;
  const underLightBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.018, 0.03),
    kitchenGlowMat,
  );
  underLightBar.position.set(0, 0.908, 0.16);
  kitchenGroup.add(underLightBar);

  // Hanging Brass Utensil Rail & Props under Lower Shelf
  const railRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.50, 8),
    brassMat,
  );
  railRod.rotation.z = Math.PI / 2;
  railRod.position.set(0, 0.78, 0.07);
  const towelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.26, 0.025),
    new THREE.MeshStandardMaterial({color: 0xd9cdb8, roughness: 0.92, side: THREE.DoubleSide}),
  );
  towelMesh.position.set(-0.49, 0.65, 0.09);
  const ladleStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6),
    new THREE.MeshStandardMaterial({color: 0xc8a972, roughness: 0.76}),
  );
  ladleStem.position.set(0.04, 0.66, 0.09);
  const ladleCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.028, 0.04, 8),
    new THREE.MeshStandardMaterial({color: 0xc8a972, roughness: 0.76}),
  );
  ladleCup.position.set(0.04, 0.53, 0.09);
  kitchenGroup.add(railRod, towelMesh, ladleStem, ladleCup);

  // Neatly Stocked Ceramic Jars & Stacked Teacups on Both Kitchen Shelves
  const jarPalette = [0x4c6e50, 0x9b5d42, 0xeae4d6, 0x3b4d63, 0x7d8a5e];
  const shelfJarGeo = new THREE.CylinderGeometry(
    0.072,
    0.078,
    0.20,
    compactMode ? 10 : 14,
  );
  const shelfLidGeo = new THREE.CylinderGeometry(0.076, 0.076, 0.03, compactMode ? 10 : 14);
  for (let j = 0; j < 5; j++) {
    const jMat = new THREE.MeshStandardMaterial({
      color: jarPalette[j % jarPalette.length],
      map: ceramicTex,
      roughness: 0.36,
    });
    const jx = -0.72 + j * 0.36;
    const jar = new THREE.Mesh(shelfJarGeo, jMat);
    jar.position.set(jx, 1.585, 0.14);
    const jLid = new THREE.Mesh(shelfLidGeo, timberMat);
    jLid.position.set(jx, 1.695, 0.14);
    kitchenGroup.add(jar, jLid);
  }

  // Lower shelf: tea tin boxes & neat stack of white teacups
  const teaBoxGeo = new THREE.BoxGeometry(0.18, 0.22, 0.16);
  const boxColors = [0x3d5c45, 0x874d38, 0x566478];
  for (let b = 0; b < 3; b++) {
    const box = new THREE.Mesh(
      teaBoxGeo,
      new THREE.MeshStandardMaterial({color: boxColors[b], roughness: 0.55}),
    );
    box.position.set(-0.65 + b * 0.24, 1.07, 0.14);
    kitchenGroup.add(box);
  }
  const stackCupGeo = new THREE.CylinderGeometry(0.055, 0.044, 0.08, compactMode ? 10 : 14);
  const stackCupMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e6,
    map: ceramicTex,
    roughness: 0.28,
  });
  for (let c = 0; c < 3; c++) {
    const cup = new THREE.Mesh(stackCupGeo, stackCupMat);
    cup.position.set(0.30 + (c % 2) * 0.18, 1.005 + (c === 2 ? 0.08 : 0), 0.14);
    kitchenGroup.add(cup);
  }
  const foldedCloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.055, 0.18),
    new THREE.MeshStandardMaterial({color: 0x627c68, roughness: 0.9}),
  );
  foldedCloth.position.set(0.72, 0.99, 0.14);
  kitchenGroup.add(foldedCloth);

  shopGroup.add(kitchenGroup);

  // Display Credenza moved behind where the player stands (south side, z = 4.70 facing -Z)
  const credenza = new THREE.Group();
  credenza.position.set(3.38, SHOP_FLOOR_Y, 4.70);
  credenza.rotation.y = Math.PI;
  const credBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.66, 0.36),
    timberMat,
  );
  credBody.position.y = 0.35;
  const credTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.045, 0.40),
    tableMat,
  );
  credTop.position.y = 0.69;
  const credPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.07, 0.16, 10),
    new THREE.MeshStandardMaterial({color: 0x4b5c4d, map: ceramicTex, roughness: 0.45}),
  );
  credPot.position.set(-0.56, 0.79, 0);
  const credBush = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshStandardMaterial({color: 0x5c804e, roughness: 0.72}),
  );
  credBush.position.set(-0.56, 0.98, 0);
  const giftBox1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.14, 0.20),
    new THREE.MeshStandardMaterial({color: 0x8f6b47, roughness: 0.65}),
  );
  giftBox1.position.set(0.42, 0.78, 0);
  const giftBox2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.12, 0.16),
    new THREE.MeshStandardMaterial({color: 0x4e6c50, roughness: 0.65}),
  );
  giftBox2.position.set(0.42, 0.91, 0);
  credenza.add(credBody, credTop, credPot, credBush, giftBox1, giftBox2);
  shopGroup.add(credenza);


  // Warm Hanging Paper Lantern above guest corner + Two Cozy Kitchen Pendant Lamps
  const lanternShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfbf0d4,
    emissive: 0xf4b85e,
    emissiveIntensity: 0.55,
    roughness: 0.85,
  });
  envGroup.userData.lanternShadeMat = lanternShadeMat;

  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-2.65, 2.25, -2.25);
  const lanternCord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6),
    timberMat,
  );
  lanternCord.position.y = 0.58;
  const lanternShade = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, compactMode ? 12 : 18, compactMode ? 10 : 14),
    lanternShadeMat,
  );
  lanternShade.scale.set(1, 1.18, 1);
  const lanternCapGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.04, 12);
  const topCap = new THREE.Mesh(lanternCapGeo, timberMat);
  topCap.position.y = 0.27;
  const botCap = new THREE.Mesh(lanternCapGeo, timberMat);
  botCap.position.y = -0.27;
  lanternGroup.add(lanternCord, lanternShade, topCap, botCap);
  shopGroup.add(lanternGroup);

  const overheadBeam = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.14, 0.18),
    timberMat,
  );
  overheadBeam.position.set(0, 2.86, 0.10);
  shopGroup.add(overheadBeam);

  for (const px of [-0.95, 0.95]) {
    const pCord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6),
      timberMat,
    );
    pCord.position.set(px, 2.46, 0.10);
    const pShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.16, compactMode ? 10 : 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x3b483d,
        roughness: 0.45,
        side: THREE.DoubleSide,
      }),
    );
    pShade.position.set(px, 2.08, 0.10);
    const pBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      lanternShadeMat,
    );
    pBulb.position.set(px, 2.03, 0.10);
    shopGroup.add(pCord, pShade, pBulb);
  }

  // Matcha Noren Curtains hung high at the Right Doorway Entrance so players & guests walk cleanly underneath
  const norenMat = new THREE.MeshStandardMaterial({
    color: 0x3b5942,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });
  const norenBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.36, 8),
    timberMat,
  );
  norenBar.rotation.x = Math.PI / 2;
  norenBar.position.set(5.26, 2.02, -1.80);
  shopGroup.add(norenBar);
  const norenPanelGeo = new THREE.BoxGeometry(0.03, 0.56, 0.40);
  for (let p = 0; p < 3; p++) {
    const panel = new THREE.Mesh(norenPanelGeo, norenMat);
    panel.position.set(5.26, 1.72, -2.22 + p * 0.42);
    shopGroup.add(panel);
  }

  // Exterior Doorway Wooden Awning & Hanging Open/Closed Signboard
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.08, 2.35),
    timberMat,
  );
  awning.position.set(5.90, 2.28, -1.80);
  awning.rotation.z = -0.22;
  shopGroup.add(awning);

  const signGroup = new THREE.Group();
  signGroup.position.set(5.48, 1.44, -0.78);
  const signFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.34, 0.54),
    timberMat,
  );
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: shopSignTex,
    roughness: 0.55,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const signFaceOut = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.28),
    signFaceMat,
  );
  signFaceOut.rotation.y = Math.PI / 2;
  signFaceOut.position.x = 0.022;
  const signFaceIn = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.28),
    signFaceMat,
  );
  signFaceIn.rotation.y = -Math.PI / 2;
  signFaceIn.position.x = -0.022;
  signGroup.add(signFrame, signFaceOut, signFaceIn);
  shopGroup.add(signGroup);

  // Enclosed South Wall behind where the player stands (z = 4.92, x: -5.45..5.45)
  // Automatically hides in TeaScene3D only when the indoor camera sits behind it (+Z).
  const southWallGroup = new THREE.Group();
  const southPlaster = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 2.95, 0.16),
    plasterMat,
  );
  southPlaster.position.set(0, 1.88, 4.92);
  const southWainscot = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 1.24, 0.18),
    timberMat,
  );
  southWainscot.position.set(0, SHOP_FLOOR_Y + 0.62, 4.92);
  const southTopBeam = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 0.14, 0.22),
    timberMat,
  );
  southTopBeam.position.set(0, 2.52, 4.92);
  const southCornerL = new THREE.Mesh(pillarGeo, timberMat);
  southCornerL.position.set(-5.25, 1.28, 4.86);
  const southCornerR = new THREE.Mesh(pillarGeo, timberMat);
  southCornerR.position.set(5.25, 1.28, 4.86);
  // Decorative framed hanging scroll/panel on the center south interior wall
  const artFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 1.02, 0.05),
    timberMat,
  );
  artFrame.position.set(0.2, 1.52, 4.81);
  const artCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.86),
    new THREE.MeshStandardMaterial({
      color: 0xe6e0cf,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  artCanvas.rotation.y = Math.PI;
  artCanvas.position.set(0.2, 1.52, 4.78);
  southWallGroup.add(
    southPlaster,
    southWainscot,
    southTopBeam,
    southCornerL,
    southCornerR,
    artFrame,
    artCanvas,
  );
  shopGroup.add(southWallGroup);
  envGroup.userData.southWallGroup = southWallGroup;

  shopGroup.traverse((obj) => {
    obj.frustumCulled = false;
  });
  envGroup.add(shopGroup);

  // === Expanded Wrap-Around Outdoor Bamboo Garden Courtyard + Village District ===
  const gardenGroup = new THREE.Group();
  const extraTextures: THREE.CanvasTexture[] = [];
  envGroup.userData.extraTextures = extraTextures;

  const deck = new THREE.Mesh(
    new THREE.PlaneGeometry(108, 82),
    new THREE.MeshStandardMaterial({
      color: 0x9cb18e,
      roughness: 0.94,
      metalness: 0,
    }),
  );
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(16.0, -0.82, -0.4);
  gardenGroup.add(deck);

  // Gravel walkways encircling ALL 4 sides of the tea house
  const gravelMat = new THREE.MeshStandardMaterial({
    color: 0xc8cdc2,
    roughness: 0.92,
  });
  const eastWalkway = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 0.04, 20.6),
    gravelMat,
  );
  eastWalkway.position.set(10.4, SHOP_FLOOR_Y - 0.04, -0.2);
  const northWalkway = new THREE.Mesh(
    new THREE.BoxGeometry(25.6, 0.04, 6.8),
    gravelMat,
  );
  northWalkway.position.set(2.4, SHOP_FLOOR_Y - 0.04, -6.9);
  const westWalkway = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.04, 20.6),
    gravelMat,
  );
  westWalkway.position.set(-7.9, SHOP_FLOOR_Y - 0.04, -0.2);
  const southWalkway = new THREE.Mesh(
    new THREE.BoxGeometry(25.6, 0.04, 5.2),
    gravelMat,
  );
  southWalkway.position.set(2.4, SHOP_FLOOR_Y - 0.04, 7.6);
  gardenGroup.add(eastWalkway, northWalkway, westWalkway, southWalkway);

  // Stepping Stones looping completely around the tea house grounds
  const stoneMat = new THREE.MeshStandardMaterial({color: 0x8d958b, roughness: 0.88});
  const stepStoneGeo = new THREE.CylinderGeometry(0.36, 0.40, 0.055, compactMode ? 8 : 12);
  const stonePathCoords: [number, number][] = [
    // East doorway patio outward toward village gate
    [8.45, -1.80], [9.65, -1.80], [10.85, -1.80], [12.15, -1.80], [13.45, -1.80], [14.75, -1.80],
    [10.65, -2.55], [10.55, -3.75],
    [9.45, -4.65], [7.95, -4.85],
    // North bamboo path behind window
    [6.45, -4.85], [4.95, -4.85], [3.45, -4.85], [1.95, -4.85],
    [0.45, -4.85], [-1.05, -4.85], [-2.55, -4.85], [-4.05, -4.85],
    [-5.55, -4.85], [-7.05, -4.65],
    // West mossy bamboo trail
    [-7.65, -3.25], [-7.75, -1.65], [-7.75, 0.05], [-7.75, 1.75],
    [-7.75, 3.45], [-7.55, 5.15], [-6.85, 6.45],
    // South front garden loop back to east courtyard
    [-5.35, 6.95], [-3.75, 7.05], [-2.15, 7.05], [-0.55, 7.05],
    [1.05, 7.05], [2.65, 7.05], [4.25, 7.05], [5.85, 7.05],
    [7.45, 6.85], [8.85, 5.95],
    // East walkway connecting south pond to doorway
    [8.75, -0.45], [8.65, 0.95], [8.65, 2.35], [8.75, 3.75],
  ];
  for (const [sx, sz] of stonePathCoords) {
    const stone = new THREE.Mesh(stepStoneGeo, stoneMat);
    stone.position.set(sx, SHOP_FLOOR_Y - 0.012, sz);
    stone.scale.set(1.1, 1, 0.85);
    gardenGroup.add(stone);
  }

  // Cozy Lotus Reflecting Pond (South-East Courtyard)
  const pondGroup = new THREE.Group();
  pondGroup.position.set(11.9, SHOP_FLOOR_Y, 4.9);
  const pondRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.24, 8, compactMode ? 18 : 26),
    stoneMat,
  );
  pondRim.rotation.x = Math.PI / 2;
  pondRim.scale.set(1.12, 0.88, 0.45);
  pondRim.position.y = 0.04;
  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(2.08, compactMode ? 18 : 26),
    new THREE.MeshStandardMaterial({
      color: 0x5c8f8a,
      roughness: 0.16,
      metalness: 0.24,
    }),
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.scale.set(1.12, 0.88, 1);
  pondWater.position.y = 0.025;
  pondGroup.add(pondRim, pondWater);

  const padMat = new THREE.MeshStandardMaterial({color: 0x4b7e46, roughness: 0.68});
  const padGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.02, 10);
  const padCoords: [number, number][] = [[-0.65, -0.35], [0.45, 0.28], [0.15, -0.58]];
  for (const [px, pz] of padCoords) {
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(px, 0.042, pz);
    pondGroup.add(pad);
  }
  const lotusBloom = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshStandardMaterial({color: 0xf2a7ba, roughness: 0.52}),
  );
  lotusBloom.scale.set(1.15, 0.65, 1.15);
  lotusBloom.position.set(0.45, 0.095, 0.28);
  pondGroup.add(lotusBloom);
  gardenGroup.add(pondGroup);

  // Outdoor Wooden Garden Benches + Paired Small Tea Tables (East patio, South garden, West trail)
  const makeBench = (bx: number, bz: number, rotY: number) => {
    const b = new THREE.Group();
    b.position.set(bx, SHOP_FLOOR_Y, bz);
    b.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.44), timberMat);
    seat.position.y = 0.44;
    const backBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.045), timberMat);
    backBar.position.set(0, 0.72, -0.2);
    const postGeo = new THREE.BoxGeometry(0.05, 0.34, 0.045);
    const pL = new THREE.Mesh(postGeo, walnutMat);
    pL.position.set(-0.56, 0.60, -0.2);
    const pR = new THREE.Mesh(postGeo, walnutMat);
    pR.position.set(0.56, 0.60, -0.2);
    const legGeo = new THREE.BoxGeometry(0.08, 0.44, 0.38);
    const lL = new THREE.Mesh(legGeo, walnutMat);
    lL.position.set(-0.56, 0.22, 0);
    const lR = new THREE.Mesh(legGeo, walnutMat);
    lR.position.set(0.56, 0.22, 0);
    b.add(seat, backBar, pL, pR, lL, lR);
    return b;
  };
  const cupCeramicMat = new THREE.MeshStandardMaterial({
    color: 0xf1ece1,
    roughness: 0.34,
  });
  const makeOutdoorTeaTable = (tx: number, tz: number) => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, SHOP_FLOOR_Y, tz);
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.40, 0.05, compactMode ? 10 : 16),
      timberMat,
    );
    top.position.y = 0.56;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.065, 0.52, compactMode ? 6 : 10),
      walnutMat,
    );
    stem.position.y = 0.28;
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.27, 0.04, compactMode ? 8 : 12),
      walnutMat,
    );
    foot.position.y = 0.02;
    const miniCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.05, 0.09, compactMode ? 8 : 12),
      cupCeramicMat,
    );
    miniCup.position.set(0.11, 0.63, -0.05);
    const miniPot = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 6),
      new THREE.MeshStandardMaterial({color: 0x627358, roughness: 0.48}),
    );
    miniPot.scale.set(1.05, 0.78, 1.05);
    miniPot.position.set(-0.10, 0.65, 0.06);
    tbl.add(top, stem, foot, miniCup, miniPot);
    return tbl;
  };
  gardenGroup.add(
    makeBench(11.4, 0.55, -Math.PI / 2),
    makeOutdoorTeaTable(10.55, 0.55),
    makeBench(0.45, 8.65, Math.PI),
    makeOutdoorTeaTable(0.45, 7.80),
    makeBench(-9.25, 0.25, Math.PI / 2),
    makeOutdoorTeaTable(-8.40, 0.25),
  );

  // Traditional Stone Garden Lanterns (Tōrō) at East Patio & Beside Pond
  const gardenLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfbf0d4,
    emissive: 0xffb958,
    emissiveIntensity: 0.45,
    roughness: 0.6,
  });
  envGroup.userData.gardenLanternMat = gardenLanternMat;
  const makeToro = (tx: number, tz: number) => {
    const t = new THREE.Group();
    t.position.set(tx, SHOP_FLOOR_Y, tz);
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.14, 6), stoneMat);
    tBase.position.y = 0.07;
    const tPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.62, 6), stoneMat);
    tPost.position.y = 0.45;
    const tCore = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), gardenLanternMat);
    tCore.position.y = 0.88;
    const tRoof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 6), stoneMat);
    tRoof.position.y = 1.12;
    t.add(tBase, tPost, tCore, tRoof);
    return t;
  };
  gardenGroup.add(makeToro(7.45, -0.35), makeToro(9.45, 4.95));

  // Soft Mossy Garden Rocks & Shrubs framing the expanded wrap-around garden
  const shrubMat = new THREE.MeshStandardMaterial({color: 0x517846, roughness: 0.82});
  const rockGeo = new THREE.DodecahedronGeometry(0.36, 0);
  const shrubGeo = new THREE.DodecahedronGeometry(0.46, 1);
  const rockPositions: [number, number, number][] = [
    [6.35, -3.55, 0.9], [12.45, -4.45, 1.35], [13.95, 1.85, 1.15],
    [-6.95, -5.85, 1.2], [0.85, -8.55, 1.1], [6.4, -8.8, 1.0],
    [-9.45, -3.85, 1.05], [-9.35, 4.95, 1.25], [3.65, 8.95, 1.0],
    [13.85, 7.65, 1.2], [-4.55, 8.65, 0.95],
  ];
  for (const [rx, rz, rs] of rockPositions) {
    const rock = new THREE.Mesh(rockGeo, stoneMat);
    rock.position.set(rx, SHOP_FLOOR_Y + 0.14 * rs, rz);
    rock.scale.set(rs * 1.25, rs * 0.65, rs);
    gardenGroup.add(rock);
  }
  const shrubPositions: [number, number, number][] = [
    [13.8, -4.1, 1.15], [14.1, 0.4, 1.1], [14.2, 6.2, 1.3],
    [11.4, -7.8, 1.3], [4.4, -9.2, 1.2], [-2.4, -9.2, 1.3],
    [-8.6, -8.4, 1.25], [-9.9, -1.6, 1.15], [-9.8, 2.8, 1.1],
    [-8.4, 8.6, 1.3], [-2.6, 9.1, 1.15], [5.8, 8.9, 1.2],
  ];
  for (const [sx, sz, ss] of shrubPositions) {
    const bush = new THREE.Mesh(shrubGeo, shrubMat);
    bush.position.set(sx, SHOP_FLOOR_Y + 0.28 * ss, sz);
    bush.scale.set(ss * 1.15, ss * 0.78, ss);
    gardenGroup.add(bush);
  }

  // Helper: Crisp Canvas Signboard Texture for Gate & Village Shops
  const makeCanvasSignTex = (
    title: string,
    subtitle: string,
    bgHex: string,
    borderHex: string,
    textHex: string,
    subHex: string,
  ) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
      ctx.fillStyle = textHex;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 46px "Noto Sans Thai", sans-serif';
      ctx.fillText(title, c.width / 2, subtitle ? 64 : 82);
      if (subtitle) {
        ctx.fillStyle = subHex;
        ctx.font = '600 28px "Noto Sans Thai", sans-serif';
        ctx.fillText(subtitle, c.width / 2, 118);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    extraTextures.push(tex);
    return tex;
  };

  // Natural Low Bamboo Perimeter Fence — East side SPLIT with open gate to Village Road!
  const fenceMat = new THREE.MeshStandardMaterial({color: 0x7b6a48, roughness: 0.78});
  const eastFenceNorth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 7.7), fenceMat);
  eastFenceNorth.position.set(15.6, SHOP_FLOOR_Y + 0.66, -6.95);
  const eastFenceSouth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 10.7), fenceMat);
  eastFenceSouth.position.set(15.6, SHOP_FLOOR_Y + 0.66, 4.85);
  const westFence = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 21.0), fenceMat);
  westFence.position.set(-10.8, SHOP_FLOOR_Y + 0.66, -0.3);
  const northFence = new THREE.Mesh(new THREE.BoxGeometry(26.6, 1.32, 0.14), fenceMat);
  northFence.position.set(2.4, SHOP_FLOOR_Y + 0.66, -10.8);
  const southFence = new THREE.Mesh(new THREE.BoxGeometry(26.6, 1.32, 0.14), fenceMat);
  southFence.position.set(2.4, SHOP_FLOOR_Y + 0.66, 10.2);
  gardenGroup.add(eastFenceNorth, eastFenceSouth, westFence, northFence, southFence);

  // Timber Village Gate Arch at East Fence Opening (x = 15.6, z: -3.1..-0.5)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(15.6, SHOP_FLOOR_Y, -1.8);
  const gatePostGeo = new THREE.BoxGeometry(0.24, 2.75, 0.24);
  const gatePostL = new THREE.Mesh(gatePostGeo, walnutMat);
  gatePostL.position.set(0, 1.375, -1.32);
  const gatePostR = new THREE.Mesh(gatePostGeo, walnutMat);
  gatePostR.position.set(0, 1.375, 1.32);
  const gateBaseGeo = new THREE.BoxGeometry(0.36, 0.22, 0.36);
  const gBaseL = new THREE.Mesh(gateBaseGeo, stoneMat);
  gBaseL.position.set(0, 0.11, -1.32);
  const gBaseR = new THREE.Mesh(gateBaseGeo, stoneMat);
  gBaseR.position.set(0, 0.11, 1.32);
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 3.25), walnutMat);
  gateBeam.position.set(0, 2.68, 0);
  const gateRoof = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 3.65), fenceMat);
  gateRoof.position.set(0, 2.86, 0);

  const gateSignTex = makeCanvasSignTex(
    'หมู่บ้านร้านค้า',
    'แผ่นเสียง · เครื่องใช้ไฟฟ้า · อุปกรณ์ชา',
    '#FAF4E4',
    '#5C4328',
    '#233029',
    '#4A6B4A',
  );
  const gateSignMat = new THREE.MeshStandardMaterial({map: gateSignTex, roughness: 0.72});
  const gateSignBoard = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.62, 2.05), gateSignMat);
  gateSignBoard.position.set(0, 2.34, 0);

  const gateLampGeo = new THREE.BoxGeometry(0.20, 0.26, 0.20);
  const gateLampL = new THREE.Mesh(gateLampGeo, gardenLanternMat);
  gateLampL.position.set(0.22, 2.02, -1.28);
  const gateLampR = new THREE.Mesh(gateLampGeo, gardenLanternMat);
  gateLampR.position.set(0.22, 2.02, 1.28);

  gateGroup.add(
    gatePostL, gatePostR, gBaseL, gBaseR, gateBeam, gateRoof,
    gateSignBoard, gateLampL, gateLampR,
  );
  gardenGroup.add(gateGroup);

  // === Village Road, Plaza & 3 Outdoor Specialty Shops ===
  const villageGroup = new THREE.Group();
  const roadMat = new THREE.MeshStandardMaterial({color: 0xb7b2a4, roughness: 0.90});
  const curbMat = new THREE.MeshStandardMaterial({color: 0x858980, roughness: 0.88});
  const plazaMat = new THREE.MeshStandardMaterial({color: 0xc9c2b2, roughness: 0.88});
  const villageWallMat = new THREE.MeshStandardMaterial({color: 0xf4ecda, roughness: 0.86});
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c9,
    emissive: 0xffc873,
    emissiveIntensity: 0.42,
    roughness: 0.32,
  });
  envGroup.userData.villageWindowGlowMat = windowGlowMat;

  // Paved Village Road from East Patio (x = 15.0) straight to Village Plaza (x = 29.0)
  const villageRoad = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.045, 3.0), roadMat);
  villageRoad.position.set(22.2, SHOP_FLOOR_Y - 0.032, -1.8);
  const curbNorth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.11, 0.22), curbMat);
  curbNorth.position.set(17.9, SHOP_FLOOR_Y + 0.02, -3.38);
  const curbSouth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.11, 0.22), curbMat);
  curbSouth.position.set(17.9, SHOP_FLOOR_Y + 0.02, -0.22);
  villageGroup.add(villageRoad, curbNorth, curbSouth);

  // Road Center Pavers
  const paverGeo = new THREE.BoxGeometry(0.68, 0.025, 0.48);
  for (let px = 16.0; px <= 20.8; px += 1.2) {
    const pv = new THREE.Mesh(paverGeo, curbMat);
    pv.position.set(px, SHOP_FLOOR_Y - 0.005, -1.8);
    villageGroup.add(pv);
  }

  // Central Village Plaza Cobblestone Slab
  const villagePlaza = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.04, 12.2), plazaMat);
  villagePlaza.position.set(26.1, SHOP_FLOOR_Y - 0.035, -1.8);
  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(1.45, 1.85, compactMode ? 20 : 28),
    curbMat,
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.set(23.2, SHOP_FLOOR_Y - 0.008, -1.8);
  villageGroup.add(villagePlaza, plazaRing);

  // Village Streetlamps along the Road & Plaza Corners
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x3b403c,
    roughness: 0.46,
    metalness: 0.55,
  });
  const makeStreetLamp = (lx: number, lz: number) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, SHOP_FLOOR_Y, lz);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.18, 6), stoneMat);
    lBase.position.y = 0.09;
    const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 2.55, 6), ironMat);
    lPole.position.y = 1.45;
    const lHead = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), gardenLanternMat);
    lHead.position.y = 2.82;
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.20, 6), ironMat);
    lCap.position.y = 3.08;
    lamp.add(lBase, lPole, lHead, lCap);
    return lamp;
  };
  villageGroup.add(
    makeStreetLamp(18.2, -3.5),
    makeStreetLamp(18.2, -0.1),
    makeStreetLamp(26.8, -5.2),
    makeStreetLamp(26.8, 1.6),
  );

  // Clickable invisible proxy list for raycasting outdoor village shops
  const villageShopProxies: THREE.Mesh[] = [];
  envGroup.userData.villageShopProxies = villageShopProxies;
  const proxyMat = new THREE.MeshBasicMaterial({visible: false});

  // Reusable Village Shop Building Builder
  const makeVillageShop = (opts: {
    id: 'village-vinyl' | 'village-electronics' | 'village-tea-equipment';
    x: number;
    z: number;
    rotY: number;
    width: number;
    depth: number;
    accentHex: number;
    awningHex: number;
    roofHex: number;
    signTitle: string;
    signSub: string;
    signBg: string;
    signBorder: string;
    signText: string;
    signSubText: string;
  }) => {
    const g = new THREE.Group();
    g.position.set(opts.x, SHOP_FLOOR_Y, opts.z);
    g.rotation.y = opts.rotY;

    const accentMat = new THREE.MeshStandardMaterial({color: opts.accentHex, roughness: 0.62});
    const awningMat = new THREE.MeshStandardMaterial({color: opts.awningHex, roughness: 0.72});
    const roofMat = new THREE.MeshStandardMaterial({color: opts.roofHex, roughness: 0.75});

    // Plinth foundation
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.35, 0.24, opts.depth + 0.35),
      stoneMat,
    );
    plinth.position.y = 0.12;

    // Main cabin body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width, 2.55, opts.depth),
      villageWallMat,
    );
    body.position.y = 1.51;

    // Lower wainscot trim
    const wainscot = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.06, 0.85, opts.depth + 0.06),
      accentMat,
    );
    wainscot.position.y = 0.66;

    // Overhanging gable-style timber roof
    const roofBase = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.65, 0.18, opts.depth + 0.65),
      roofMat,
    );
    roofBase.position.y = 2.86;
    const roofPeak = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.35, 0.42, opts.depth * 0.56),
      roofMat,
    );
    roofPeak.position.y = 3.14;

    // Slanted cloth awning over storefront window & door
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width - 0.15, 0.09, 1.05),
      awningMat,
    );
    awning.position.set(0, 2.28, opts.depth / 2 + 0.42);
    awning.rotation.x = 0.28;

    // Front wooden door
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 1.85, 0.10),
      walnutMat,
    );
    doorFrame.position.set(-opts.width * 0.27, 1.16, opts.depth / 2 + 0.03);
    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.92, 0.12),
      windowGlowMat,
    );
    doorGlass.position.set(-opts.width * 0.27, 1.48, opts.depth / 2 + 0.04);

    // Wide display window
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.46, 1.08, 0.12),
      walnutMat,
    );
    winFrame.position.set(opts.width * 0.18, 1.42, opts.depth / 2 + 0.03);
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.42, 0.92, 0.14),
      windowGlowMat,
    );
    winGlass.position.set(opts.width * 0.18, 1.42, opts.depth / 2 + 0.04);

    // Storefront Signboard
    const sTex = makeCanvasSignTex(
      opts.signTitle,
      opts.signSub,
      opts.signBg,
      opts.signBorder,
      opts.signText,
      opts.signSubText,
    );
    const sMat = new THREE.MeshStandardMaterial({map: sTex, roughness: 0.65});
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.78, 0.68, 0.10),
      sMat,
    );
    signBoard.position.set(0, 2.74, opts.depth / 2 + 0.34);

    // Front counter ledge for themed mini displays
    const displayLedge = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.48, 0.08, 0.42),
      timberMat,
    );
    displayLedge.position.set(opts.width * 0.18, 0.88, opts.depth / 2 + 0.22);

    // Raycast click proxy
    const proxy = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width + 0.4, 3.2, opts.depth + 0.9),
      proxyMat,
    );
    proxy.position.set(0, 1.6, 0.2);
    proxy.userData.interactId = opts.id;
    villageShopProxies.push(proxy);

    g.add(
      plinth, body, wainscot, roofBase, roofPeak, awning,
      doorFrame, doorGlass, winFrame, winGlass, signBoard, displayLedge, proxy,
    );
    return g;
  };

  // Shop 1: Vinyl & Record Player Shop (North of Plaza, facing South +Z)
  const vinylShop = makeVillageShop({
    id: 'village-vinyl',
    x: 23.2,
    z: -6.2,
    rotY: 0,
    width: 4.5,
    depth: 2.5,
    accentHex: 0x6b3a3a,
    awningHex: 0x9c4842,
    roofHex: 0x45312c,
    signTitle: 'ร้านแผ่นเสียง',
    signSub: 'เครื่องเล่นแผ่นเสียง & อัลบั้ม',
    signBg: '#2A1D1B',
    signBorder: '#D4A85B',
    signText: '#FAF1DD',
    signSubText: '#E2C384',
  });
  // Decorative oversized vinyl disc emblem + mini turntable on ledge
  const emblemDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.05, 18),
    new THREE.MeshStandardMaterial({color: 0x1e1d21, roughness: 0.25, metalness: 0.35}),
  );
  emblemDisc.rotation.x = Math.PI / 2;
  emblemDisc.position.set(-1.55, 2.74, 1.56);
  const emblemLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12),
    new THREE.MeshStandardMaterial({color: 0xd4a85b, roughness: 0.4}),
  );
  emblemLabel.rotation.x = Math.PI / 2;
  emblemLabel.position.set(-1.55, 2.74, 1.57);
  const miniPlatterBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.10, 0.34),
    walnutMat,
  );
  miniPlatterBase.position.set(0.82, 0.97, 1.46);
  const miniVinyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.025, 14),
    new THREE.MeshStandardMaterial({color: 0x1b1a1e, roughness: 0.25}),
  );
  miniVinyl.position.set(0.82, 1.04, 1.46);
  vinylShop.add(emblemDisc, emblemLabel, miniPlatterBase, miniVinyl);
  villageGroup.add(vinylShop);

  // Shop 2: Electronics & Radio Shop (East end of Plaza, facing West -X down the road)
  const electronicsShop = makeVillageShop({
    id: 'village-electronics',
    x: 29.9,
    z: -1.8,
    rotY: -Math.PI / 2,
    width: 4.5,
    depth: 2.5,
    accentHex: 0x35536b,
    awningHex: 0x4b7496,
    roofHex: 0x2c3944,
    signTitle: 'ร้านเครื่องใช้ไฟฟ้า',
    signSub: 'วิทยุคลาสสิก & เครื่องเสียง',
    signBg: '#1D2B38',
    signBorder: '#9EC5E0',
    signText: '#F4F9FD',
    signSubText: '#B7D9F0',
  });
  // Rooftop radio antenna mast + glowing tip + mini retro radios on display ledge
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.35, 6), ironMat);
  mast.position.set(1.4, 3.85, -0.35);
  const mastTip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), gardenLanternMat);
  mastTip.position.set(1.4, 4.56, -0.35);
  const miniRadioBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.26, 0.22),
    new THREE.MeshStandardMaterial({color: 0x9b663f, roughness: 0.52}),
  );
  miniRadioBody.position.set(0.75, 1.05, 1.46);
  const miniRadioDial = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.09, 0.03),
    windowGlowMat,
  );
  miniRadioDial.position.set(0.82, 1.09, 1.58);
  const miniRadioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 4), ironMat);
  miniRadioAnt.position.set(0.60, 1.31, 1.44);
  miniRadioAnt.rotation.z = -0.2;
  electronicsShop.add(mast, mastTip, miniRadioBody, miniRadioDial, miniRadioAnt);
  villageGroup.add(electronicsShop);

  // Shop 3: Tea Equipment Shop (South of Plaza, facing North -Z)
  const teaEquipShop = makeVillageShop({
    id: 'village-tea-equipment',
    x: 23.2,
    z: 2.8,
    rotY: Math.PI,
    width: 4.5,
    depth: 2.5,
    accentHex: 0x3b6444,
    awningHex: 0x2e6f40,
    roofHex: 0x2f3b31,
    signTitle: 'ร้านอุปกรณ์ทำชา',
    signSub: 'กาต้มน้ำ · แปรงตีมัทฉะ · กาชงชา',
    signBg: '#213325',
    signBorder: '#C7DCA7',
    signText: '#F5FBF0',
    signSubText: '#CDE2B5',
  });
  // Display mini ceramic teapot & matcha bowl on storefront ledge
  const dPot = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshStandardMaterial({color: 0x526b4a, roughness: 0.42}),
  );
  dPot.scale.set(1.05, 0.78, 1.05);
  dPot.position.set(0.55, 1.02, 1.46);
  const dBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.09, 0.12, 10),
    cupCeramicMat,
  );
  dBowl.position.set(1.02, 0.98, 1.46);
  const dCan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10),
    new THREE.MeshStandardMaterial({color: 0xb08448, roughness: 0.35, metalness: 0.35}),
  );
  dCan.position.set(1.36, 1.03, 1.46);
  teaEquipShop.add(dPot, dBowl, dCan);
  villageGroup.add(teaEquipShop);

  // Soft Decorative Village Trees & Perimeter Low Fence
  const trunkMat = new THREE.MeshStandardMaterial({color: 0x614c37, roughness: 0.88});
  const makeVillageTree = (tx: number, tz: number, sc: number) => {
    const tr = new THREE.Group();
    tr.position.set(tx, SHOP_FLOOR_Y, tz);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * sc, 0.22 * sc, 1.85 * sc, 7),
      trunkMat,
    );
    trunk.position.y = 0.925 * sc;
    const crown1 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95 * sc, 1),
      shrubMat,
    );
    crown1.position.set(0, 2.25 * sc, 0);
    crown1.scale.set(1.15, 0.88, 1.05);
    const crown2 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.68 * sc, 1),
      new THREE.MeshStandardMaterial({color: 0x678f56, roughness: 0.82}),
    );
    crown2.position.set(0.42 * sc, 2.68 * sc, -0.22 * sc);
    tr.add(trunk, crown1, crown2);
    return tr;
  };
  villageGroup.add(
    makeVillageTree(18.6, -6.8, 1.1),
    makeVillageTree(18.8, 3.3, 1.05),
    makeVillageTree(28.4, -7.2, 1.25),
    makeVillageTree(28.8, 3.9, 1.15),
    makeVillageTree(32.9, -4.6, 1.2),
    makeVillageTree(33.1, 1.6, 1.1),
  );

  // Low Wooden Village Boundary Fence framing road & plaza neatly
  const vFenceN1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.92, 0.14), fenceMat);
  vFenceN1.position.set(18.2, SHOP_FLOOR_Y + 0.46, -4.4);
  const vFenceS1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.92, 0.14), fenceMat);
  vFenceS1.position.set(18.2, SHOP_FLOOR_Y + 0.46, 0.8);
  const vFenceN2 = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.92, 0.14), fenceMat);
  vFenceN2.position.set(26.3, SHOP_FLOOR_Y + 0.46, -8.3);
  const vFenceS2 = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.92, 0.14), fenceMat);
  vFenceS2.position.set(26.3, SHOP_FLOOR_Y + 0.46, 4.7);
  const vFenceE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 13.0), fenceMat);
  vFenceE.position.set(32.2, SHOP_FLOOR_Y + 0.46, -1.8);
  villageGroup.add(vFenceN1, vFenceS1, vFenceN2, vFenceS2, vFenceE);

  // Extra soft village greenery bushes
  const vBushes: [number, number, number][] = [
    [17.1, -3.9, 0.95], [17.1, 0.3, 0.95],
    [20.2, -7.2, 1.1], [20.2, 3.6, 1.1],
    [27.2, -6.9, 1.0], [27.2, 3.3, 1.0],
    [30.9, -5.6, 1.15], [30.9, 2.0, 1.15],
  ];
  for (const [bx, bz, bs] of vBushes) {
    const b = new THREE.Mesh(shrubGeo, shrubMat);
    b.position.set(bx, SHOP_FLOOR_Y + 0.28 * bs, bz);
    b.scale.set(bs * 1.15, bs * 0.78, bs);
    villageGroup.add(b);
  }

  gardenGroup.add(villageGroup);

  gardenGroup.traverse((obj) => {
    obj.frustumCulled = false;
  });
  envGroup.add(gardenGroup);

  envGroup.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return envGroup;
}

export function createShopAtmosphereAndAppliancesSystem(
  shadowTex: THREE.CanvasTexture,
  compactMode = false,
  ultraCompact = false,
): ShopAtmosphereAndAppliancesHandles {
  const root = new THREE.Group();
  const SHOP_FLOOR_Y = -0.78;

  // 1. Animated Courtyard Bamboo Garden Backdrop (pivoted at grounded root y = -0.85)
  const bambooCount = ultraCompact ? 10 : compactMode ? 14 : 22;
  const stalkGeo = new THREE.CylinderGeometry(
    0.065,
    0.08,
    4.6,
    ultraCompact ? 6 : compactMode ? 7 : 10,
  );
  stalkGeo.translate(0, 2.3, 0);
  const stalkMat = new THREE.MeshStandardMaterial({
    color: 0x628358,
    roughness: 0.55,
    metalness: 0.02,
  });
  const bambooInstanced = new THREE.InstancedMesh(
    stalkGeo,
    stalkMat,
    bambooCount,
  );
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  const bambooBases: BambooStalkBase[] = [];

  for (let i = 0; i < bambooCount; i++) {
    const t = i / (bambooCount - 1) - 0.5;
    const base: BambooStalkBase = {
      x: t * 7.8 + ((i % 3) - 1) * 0.22,
      y: -0.85,
      z: -5.75 - (i % 4) * 0.65,
      rotX: ((i % 5) - 2) * 0.022,
      rotY: i * 0.4,
      rotZ: ((i % 7) - 3) * 0.018,
      scaleX: 0.85 + (i % 4) * 0.12,
      scaleY: 1 + (i % 3) * 0.15,
      scaleZ: 0.85 + (i % 4) * 0.12,
      phase: i * 0.73,
    };
    bambooBases.push(base);

    dummy.position.set(base.x, base.y, base.z);
    dummy.rotation.set(base.rotX, base.rotY, base.rotZ);
    dummy.scale.set(base.scaleX, base.scaleY, base.scaleZ);
    dummy.updateMatrix();
    bambooInstanced.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.28 + (i % 4) * 0.015, 0.25, 0.44 + (i % 3) * 0.06);
    bambooInstanced.setColorAt(i, tint);
  }
  bambooInstanced.instanceMatrix.needsUpdate = true;
  if (bambooInstanced.instanceColor) {
    bambooInstanced.instanceColor.needsUpdate = true;
  }
  bambooInstanced.frustumCulled = false;
  root.add(bambooInstanced);

  // 2. 3D Falling Rain Streaks (outside lattice window + doorway)
  const rainCount = ultraCompact ? 45 : compactMode ? 80 : 140;
  const rainGeo = new THREE.BoxGeometry(0.012, 0.34, 0.012);
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0xd2e6f0,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const rainInstanced = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
  rainInstanced.frustumCulled = false;
  rainInstanced.visible = false;
  const rainSeeds: DropParticleSeed[] = [];
  for (let i = 0; i < rainCount; i++) {
    const atDoorway = i % 5 === 0;
    const x = atDoorway
      ? 5.75 + ((i * 37) % 100) / 70
      : -3.2 + ((i * 53) % 100) / 15.5;
    const z = atDoorway
      ? -2.85 + ((i * 29) % 100) / 48
      : -3.45 - ((i * 41) % 100) / 45;
    rainSeeds.push({
      x,
      y: 3.4,
      z,
      speed: 3.8 + (i % 5) * 0.45,
      scale: 0.8 + (i % 3) * 0.2,
      phase: (i * 0.137) % 1,
    });
  }
  root.add(rainInstanced);

  // 3. 3D Drifting Bamboo Leaves (Breeze & Strong Wind)
  const leafCount = ultraCompact ? 16 : compactMode ? 26 : 40;
  const windLeafGeo = new THREE.PlaneGeometry(0.09, 0.042);
  const windLeafMat = new THREE.MeshStandardMaterial({
    color: 0x769f58,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const leavesInstanced = new THREE.InstancedMesh(
    windLeafGeo,
    windLeafMat,
    leafCount,
  );
  leavesInstanced.frustumCulled = false;
  leavesInstanced.visible = false;
  const leafSeeds: DropParticleSeed[] = [];
  for (let i = 0; i < leafCount; i++) {
    const insideBreeze = i % 4 === 0;
    leafSeeds.push({
      x: insideBreeze ? 5.2 - (i % 5) * 0.6 : -3.4 + (i % 9) * 0.85,
      y: 0.25 + (i % 6) * 0.42,
      z: insideBreeze ? -1.8 + ((i % 4) - 1.5) * 0.35 : -3.55 - (i % 4) * 0.45,
      speed: 0.55 + (i % 5) * 0.16,
      scale: 0.8 + (i % 3) * 0.25,
      phase: (i * 0.193) % 1,
    });
  }
  root.add(leavesInstanced);

  // 4. Grounded 3D Front-Loading Washing Machine (runs at Night in Back-Left Corner)
  const washerGroup = new THREE.Group();
  washerGroup.position.set(-4.52, SHOP_FLOOR_Y, -2.28);
  washerGroup.rotation.y = Math.PI * 0.42;
  washerGroup.add(makeContactShadow(1.15, shadowTex, 0.46));

  const washerCabinetGroup = new THREE.Group();
  washerGroup.add(washerCabinetGroup);

  const enamelMat = new THREE.MeshStandardMaterial({
    color: 0xedeae2,
    roughness: 0.34,
    metalness: 0.08,
  });
  const fasciaMat = new THREE.MeshStandardMaterial({
    color: 0x363b42,
    roughness: 0.42,
    metalness: 0.18,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xcad0d6,
    roughness: 0.22,
    metalness: 0.86,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x26282b,
    roughness: 0.85,
  });

  const footGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.035, 10);
  for (const [fx, fz] of [
    [-0.29, -0.25],
    [0.29, -0.25],
    [-0.29, 0.25],
    [0.29, 0.25],
  ] as [number, number][]) {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, 0.0175, fz);
    washerCabinetGroup.add(foot);
  }

  const cabinetBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.92, 0.64),
    enamelMat,
  );
  cabinetBody.position.y = 0.495;
  cabinetBody.castShadow = !compactMode;
  cabinetBody.receiveShadow = true;
  washerCabinetGroup.add(cabinetBody);

  const topLid = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.035, 0.66),
    enamelMat,
  );
  topLid.position.y = 0.965;
  washerCabinetGroup.add(topLid);

  const controlFascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.70, 0.14, 0.03),
    fasciaMat,
  );
  controlFascia.position.set(0, 0.87, 0.322);
  washerCabinetGroup.add(controlFascia);

  const drawerBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.095, 0.035),
    enamelMat,
  );
  drawerBox.position.set(-0.22, 0.87, 0.326);
  washerCabinetGroup.add(drawerBox);

  const dialKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.04, 0.035, compactMode ? 12 : 18),
    chromeMat,
  );
  dialKnob.rotation.x = Math.PI / 2;
  dialKnob.position.set(0, 0.87, 0.34);
  washerCabinetGroup.add(dialKnob);

  // LED Status Lights (lit when timeOfDay === 'night')
  const washerPowerLedMat = new THREE.MeshStandardMaterial({
    color: 0x3f5046,
    emissive: 0x4de68f,
    emissiveIntensity: 0,
    roughness: 0.3,
  });
  const powerLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 8, 8),
    washerPowerLedMat,
  );
  powerLed.position.set(0.24, 0.89, 0.338);
  washerCabinetGroup.add(powerLed);

  const washerCycleLedMat = new THREE.MeshStandardMaterial({
    color: 0x524634,
    emissive: 0xffb84d,
    emissiveIntensity: 0,
    roughness: 0.3,
  });
  const cycleLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.032, 0.012),
    washerCycleLedMat,
  );
  cycleLed.position.set(0.14, 0.87, 0.336);
  washerCabinetGroup.add(cycleLed);

  // Circular Porthole Bezel & Recessed Spinning Drum
  const portholeY = 0.43;
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.032, 10, compactMode ? 20 : 30),
    chromeMat,
  );
  bezel.position.set(0, portholeY, 0.322);
  washerCabinetGroup.add(bezel);

  const gasket = new THREE.Mesh(
    new THREE.TorusGeometry(0.20, 0.018, 8, compactMode ? 18 : 26),
    footMat,
  );
  gasket.position.set(0, portholeY, 0.315);
  washerCabinetGroup.add(gasket);

  const washerDrumGlowMat = new THREE.MeshStandardMaterial({
    color: 0x222930,
    emissive: 0x7bc2e8,
    emissiveIntensity: 0,
    roughness: 0.4,
    metalness: 0.72,
  });

  const washerDrumGroup = new THREE.Group();
  washerDrumGroup.position.set(0, portholeY, 0.22);
  const drumBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205, 0.205, 0.16, compactMode ? 16 : 24),
    washerDrumGlowMat,
  );
  drumBack.rotation.x = Math.PI / 2;
  washerDrumGroup.add(drumBack);

  const paddleGeo = new THREE.BoxGeometry(0.035, 0.12, 0.12);
  for (let p = 0; p < 3; p++) {
    const a = (p / 3) * Math.PI * 2;
    const paddle = new THREE.Mesh(paddleGeo, chromeMat);
    paddle.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.01);
    paddle.rotation.z = a;
    washerDrumGroup.add(paddle);
  }

  const washerLaundryGroup = new THREE.Group();
  const clothColors = [0xd98068, 0x7398ad, 0xe8dcc8, 0x6f9468];
  const clothGeo = new THREE.SphereGeometry(0.068, 8, 8);
  clothColors.forEach((col, idx) => {
    const cloth = new THREE.Mesh(
      clothGeo,
      new THREE.MeshStandardMaterial({color: col, roughness: 0.9}),
    );
    const a = (idx / clothColors.length) * Math.PI * 2;
    cloth.scale.set(1.25, 0.75, 0.85);
    cloth.position.set(Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.045);
    cloth.rotation.set(idx * 0.5, idx * 0.8, a);
    washerLaundryGroup.add(cloth);
  });
  washerDrumGroup.add(washerLaundryGroup);
  washerCabinetGroup.add(washerDrumGroup);

  const glassDoor = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, compactMode ? 18 : 26),
    new THREE.MeshStandardMaterial({
      color: 0xdff2fa,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  glassDoor.position.set(0, portholeY, 0.334);
  glassDoor.renderOrder = 6;
  washerCabinetGroup.add(glassDoor);
  root.add(washerGroup);

  // 5. Grounded 3D Electric Oscillating Pedestal Fan (x = 4.18, z = 0.65)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(4.18, SHOP_FLOOR_Y, 0.65);
  fanGroup.rotation.y = -Math.PI * 0.68;
  fanGroup.add(makeContactShadow(0.76, shadowTex, 0.42));

  const fanBodyMat = new THREE.MeshStandardMaterial({
    color: 0xebebe4,
    roughness: 0.42,
    metalness: 0.08,
  });
  const fanBladeMat = new THREE.MeshStandardMaterial({
    color: 0x69957b,
    roughness: 0.36,
    metalness: 0.12,
  });
  const fanButtonMat = new THREE.MeshStandardMaterial({
    color: 0x5c7366,
    emissive: 0x4ca875,
    emissiveIntensity: 0,
    roughness: 0.35,
  });

  const fanBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.27, 0.055, compactMode ? 14 : 22),
    fanBodyMat,
  );
  fanBase.position.y = 0.0275;
  fanBase.castShadow = !compactMode;
  fanBase.receiveShadow = true;
  fanGroup.add(fanBase);

  const lowerPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.56, 12),
    fanBodyMat,
  );
  lowerPole.position.y = 0.32;
  fanGroup.add(lowerPole);

  const controlPod = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.18, 0.075),
    fanBodyMat,
  );
  controlPod.position.set(0, 0.58, 0.03);
  fanGroup.add(controlPod);

  const fanLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.024, 0.02),
    fanButtonMat,
  );
  fanLed.position.set(0, 0.62, 0.068);
  fanGroup.add(fanLed);

  const chromeNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.48, 10),
    chromeMat,
  );
  chromeNeck.position.y = 0.86;
  fanGroup.add(chromeNeck);

  const fanOscillateGroup = new THREE.Group();
  fanOscillateGroup.position.set(0, 1.12, 0);
  fanGroup.add(fanOscillateGroup);

  const motorHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.082, 0.20, compactMode ? 12 : 16),
    fanBodyMat,
  );
  motorHousing.rotation.x = Math.PI / 2;
  motorHousing.position.set(0, 0, -0.05);
  fanOscillateGroup.add(motorHousing);

  const guardRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.27, 0.011, 8, compactMode ? 18 : 28),
    chromeMat,
  );
  guardRingOuter.position.z = 0.09;
  const guardRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.008, 6, compactMode ? 14 : 22),
    chromeMat,
  );
  guardRingInner.position.z = 0.11;
  const guardHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.018, 14),
    fanBodyMat,
  );
  guardHub.rotation.x = Math.PI / 2;
  guardHub.position.z = 0.118;
  fanOscillateGroup.add(guardRingOuter, guardRingInner, guardHub);

  // Wire spokes across guard
  const spokeGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.54, 6);
  for (let s = 0; s < 4; s++) {
    const spoke = new THREE.Mesh(spokeGeo, chromeMat);
    spoke.position.z = 0.105;
    spoke.rotation.z = (s * Math.PI) / 4;
    fanOscillateGroup.add(spoke);
  }

  const fanBladesGroup = new THREE.Group();
  fanBladesGroup.position.set(0, 0, 0.08);
  const spinnerCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 12, 10),
    fanBodyMat,
  );
  spinnerCap.scale.z = 0.7;
  fanBladesGroup.add(spinnerCap);

  const bladeGeo = new THREE.BoxGeometry(0.095, 0.20, 0.012);
  bladeGeo.translate(0, 0.115, 0);
  for (let b = 0; b < 4; b++) {
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = (b * Math.PI) / 2;
    const blade = new THREE.Mesh(bladeGeo, fanBladeMat);
    blade.rotation.y = 0.36;
    bladeHolder.add(blade);
    fanBladesGroup.add(bladeHolder);
  }
  fanOscillateGroup.add(fanBladesGroup);
  root.add(fanGroup);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {
    root,
    bambooInstanced,
    bambooBases,
    rainInstanced,
    rainSeeds,
    leavesInstanced,
    leafSeeds,
    washerGroup,
    washerCabinetGroup,
    washerDrumGroup,
    washerLaundryGroup,
    washerPowerLedMat,
    washerCycleLedMat,
    washerDrumGlowMat,
    fanGroup,
    fanOscillateGroup,
    fanBladesGroup,
    fanButtonMat,
  };
}

export function createTeaVesselSystem(
  ceramicTex: THREE.CanvasTexture,
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  isSoftwareGl: boolean,
  compactMode = false,
  ultraCompact = false,
): TeaVesselHandles {
  const root = new THREE.Group();
  root.position.set(-0.22, 0, 0.08);

  const radialLg = ultraCompact ? 20 : compactMode ? 28 : 44;
  const radialXl = ultraCompact ? 22 : compactMode ? 30 : 48;
  const radialMd = ultraCompact ? 18 : compactMode ? 22 : 36;
  const radialTube = ultraCompact ? 12 : compactMode ? 16 : 24;

  // Contact shadow disc
  root.add(makeContactShadow(1.55, shadowTex, 0.55));

  // Wooden Coaster (LatheGeometry)
  const coasterPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.56, 0),
    new THREE.Vector2(0.60, 0.03),
    new THREE.Vector2(0.58, 0.055),
    new THREE.Vector2(0.46, 0.035),
    new THREE.Vector2(0, 0.035),
  ];
  const coaster = new THREE.Mesh(
    new THREE.LatheGeometry(coasterPts, compactMode ? 26 : 40),
    new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.65,
      metalness: 0.03,
    }),
  );
  coaster.castShadow = true;
  coaster.receiveShadow = true;
  root.add(coaster);

  // === Style A: Glazed Ceramic Cup (for Green / Oolong / Black / Rosetta Latte) ===
  const ceramicGroup = new THREE.Group();
  ceramicGroup.position.y = 0.035;

  const mugPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.28, 0),
    new THREE.Vector2(0.32, 0.06),
    new THREE.Vector2(0.42, 0.34),
    new THREE.Vector2(0.45, 0.68),
    new THREE.Vector2(0.46, 0.74),
    new THREE.Vector2(0.415, 0.74),
    new THREE.Vector2(0.385, 0.36),
    new THREE.Vector2(0.27, 0.07),
    new THREE.Vector2(0, 0.07),
  ];
  const ceramicBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf2efe6,
    map: ceramicTex,
    roughness: 0.28,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const mugBody = new THREE.Mesh(
    new THREE.LatheGeometry(mugPts, radialLg),
    ceramicBodyMat,
  );
  mugBody.castShadow = true;
  mugBody.receiveShadow = true;
  ceramicGroup.add(mugBody);

  // Matte clay foot ring for roughness contrast (>= 0.25 delta)
  const mugFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.27, 0.045, compactMode ? 20 : 32),
    new THREE.MeshStandardMaterial({
      color: 0x9b8873,
      roughness: 0.88,
      metalness: 0,
    }),
  );
  mugFoot.position.y = 0.022;
  ceramicGroup.add(mugFoot);

  // Ceramic saucer (shown for rosetta latte)
  const saucerPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.34, 0),
    new THREE.Vector2(0.62, 0.045),
    new THREE.Vector2(0.66, 0.07),
    new THREE.Vector2(0.63, 0.075),
    new THREE.Vector2(0.32, 0.022),
    new THREE.Vector2(0, 0.022),
  ];
  const saucerMesh = new THREE.Mesh(
    new THREE.LatheGeometry(saucerPts, radialLg),
    new THREE.MeshStandardMaterial({
      color: 0xf8f6ef,
      roughness: 0.24,
      metalness: 0.04,
    }),
  );
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  saucerMesh.visible = false;
  ceramicGroup.add(saucerMesh);

  // Ceramic handle via TubeGeometry
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.43, 0.60, 0),
    new THREE.Vector3(0.64, 0.56, 0),
    new THREE.Vector3(0.66, 0.34, 0),
    new THREE.Vector3(0.40, 0.22, 0),
  ]);
  const ceramicHandleMat = new THREE.MeshStandardMaterial({
    color: 0xf2efe6,
    map: ceramicTex,
    roughness: 0.28,
    metalness: 0.04,
  });
  const mugHandle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, radialTube, 0.045, compactMode ? 10 : 14, false),
    ceramicHandleMat,
  );
  mugHandle.castShadow = true;
  ceramicGroup.add(mugHandle);
  root.add(ceramicGroup);

  // === Style B: Wide Matcha Chawan Bowl ===
  const chawanGroup = new THREE.Group();
  chawanGroup.position.y = 0.035;

  const chawanPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.26, 0),
    new THREE.Vector2(0.32, 0.08),
    new THREE.Vector2(0.50, 0.28),
    new THREE.Vector2(0.54, 0.56),
    new THREE.Vector2(0.53, 0.60),
    new THREE.Vector2(0.48, 0.60),
    new THREE.Vector2(0.44, 0.30),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0, 0.08),
  ];
  const chawanBodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b483d,
    map: ceramicTex,
    roughness: 0.34,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const chawanBody = new THREE.Mesh(
    new THREE.LatheGeometry(chawanPts, radialXl),
    chawanBodyMat,
  );
  chawanBody.castShadow = true;
  chawanBody.receiveShadow = true;
  chawanGroup.add(chawanBody);

  const chawanRimMat = new THREE.MeshStandardMaterial({
    color: 0xb6956a,
    roughness: 0.55,
    metalness: 0.12,
  });
  const chawanRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.505, 0.025, compactMode ? 10 : 14, radialXl),
    chawanRimMat,
  );
  chawanRim.rotation.x = Math.PI / 2;
  chawanRim.position.y = 0.595;
  chawanGroup.add(chawanRim);

  // Golden Kintsugi Repair Seam (for kintsugi-matcha)
  const kintsugiCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, 0.57, 0.52),
    new THREE.Vector3(0.03, 0.42, 0.50),
    new THREE.Vector3(-0.04, 0.27, 0.45),
    new THREE.Vector3(0.04, 0.11, 0.32),
  ]);
  const kintsugiSeam = new THREE.Mesh(
    new THREE.TubeGeometry(kintsugiCurve, compactMode ? 14 : 20, 0.013, 6, false),
    new THREE.MeshStandardMaterial({
      color: 0xe6be53,
      metalness: 0.9,
      roughness: 0.2,
    }),
  );
  kintsugiSeam.visible = false;
  chawanGroup.add(kintsugiSeam);

  chawanGroup.visible = false;
  root.add(chawanGroup);

  // === Style C: Heatproof Glass Cup (for Latte / Thai Tea / Butterfly Pea / Chamomile) ===
  const glassGroup = new THREE.Group();
  glassGroup.position.y = 0.035;

  const glassPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.30, 0),
    new THREE.Vector2(0.34, 0.06),
    new THREE.Vector2(0.44, 0.72),
    new THREE.Vector2(0.45, 0.76),
    new THREE.Vector2(0.42, 0.76),
    new THREE.Vector2(0.39, 0.40),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0, 0.06),
  ];
  const liteShader = isSoftwareGl || compactMode;
  const glassMat = liteShader
    ? new THREE.MeshStandardMaterial({
        color: 0xeaf2ef,
        metalness: 0.05,
        roughness: 0.14,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.08,
        transmission: 0.78,
        transparent: true,
        opacity: 0.92,
        ior: 1.5,
        thickness: 0.25,
        clearcoat: 1.0,
        depthWrite: false,
      });
  const glassMesh = new THREE.Mesh(
    new THREE.LatheGeometry(glassPts, radialLg),
    glassMat,
  );
  glassMesh.renderOrder = 10;
  glassMesh.frustumCulled = false;
  glassGroup.add(glassMesh);

  const glassHandle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, radialTube, 0.036, compactMode ? 8 : 12, false),
    glassMat,
  );
  glassHandle.renderOrder = 10;
  glassHandle.frustumCulled = false;
  glassGroup.add(glassHandle);
  glassGroup.visible = false;
  root.add(glassGroup);

  // === Dynamic Liquid Volume (sized cleanly inside ceramic, chawan, & glass walls; opaque so glass sorting never flips) ===
  const liquidGroup = new THREE.Group();
  liquidGroup.position.y = 0.12;

  const liquidMaterial: THREE.MeshStandardMaterial = liteShader
    ? new THREE.MeshStandardMaterial({
        color: 0xe8e6df,
        roughness: 0.16,
        metalness: 0.04,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xe8e6df,
        roughness: 0.12,
        metalness: 0.02,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
      });

  const liquidGeo = new THREE.CylinderGeometry(0.375, 0.232, 0.53, radialMd);
  liquidGeo.translate(0, 0.265, 0);
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMaterial);
  liquidMesh.renderOrder = 1;
  liquidMesh.frustumCulled = false;
  liquidGroup.add(liquidMesh);
  liquidGroup.scale.y = 0.001;
  liquidGroup.visible = false;
  root.add(liquidGroup);

  // === Tea Leaves / Matcha Powder Bed ===
  const leavesGroup = new THREE.Group();
  leavesGroup.position.y = 0.135;
  const leafMaterial = new THREE.MeshStandardMaterial({
    color: 0x4e7a3a,
    roughness: 0.85,
    metalness: 0,
  });
  const leafMeshes: THREE.Mesh[] = [];
  const leafGeo = new THREE.DodecahedronGeometry(0.042, 0);
  const leafCount = ultraCompact ? 6 : compactMode ? 10 : 14;
  for (let i = 0; i < leafCount; i++) {
    const m = new THREE.Mesh(leafGeo, leafMaterial);
    const angle = (i / leafCount) * Math.PI * 2;
    const rad = (i % 3) * 0.055 + 0.03;
    m.position.set(
      Math.cos(angle) * rad,
      (i % 2) * 0.015,
      Math.sin(angle) * rad,
    );
    m.scale.set(1.2, 0.45, 0.85);
    m.rotation.set(i * 0.4, angle, i * 0.2);
    m.frustumCulled = false;
    leavesGroup.add(m);
    leafMeshes.push(m);
  }
  root.add(leavesGroup);

  // === Toppings: Ice Cubes (shared geometry) ===
  const iceGroup = new THREE.Group();
  iceGroup.position.y = 0.56;
  const iceMat = liteShader
    ? new THREE.MeshStandardMaterial({
        color: 0xe6f4fa,
        roughness: 0.16,
        metalness: 0.05,
        transparent: true,
        opacity: 0.65,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xe6f4fa,
        roughness: 0.12,
        metalness: 0,
        transparent: true,
        opacity: 0.65,
        clearcoat: 1,
        ior: 1.31,
      });
  const iceGeo = new THREE.BoxGeometry(0.16, 0.15, 0.16);
  const iceCubes: THREE.Mesh[] = [];
  const icePositions: [number, number, number, number][] = [
    [-0.14, 0.02, -0.06, 0.3],
    [0.12, 0.04, -0.09, -0.5],
    [0.02, 0.01, 0.14, 0.8],
  ];
  for (const [ix, iy, iz, rot] of icePositions) {
    const cube = new THREE.Mesh(iceGeo, iceMat);
    cube.position.set(ix, iy, iz);
    cube.rotation.set(rot * 0.4, rot, rot * 0.3);
    cube.renderOrder = 4;
    iceGroup.add(cube);
    iceCubes.push(cube);
  }
  iceGroup.visible = false;
  root.add(iceGroup);

  // === Toppings: Lemon Wheel perched on rim ===
  const lemonGroup = new THREE.Group();
  const rind = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.032, 24),
    new THREE.MeshStandardMaterial({color: 0xe5be28, roughness: 0.45}),
  );
  const pith = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.035, 24),
    new THREE.MeshStandardMaterial({color: 0xfff6cf, roughness: 0.35}),
  );
  const pulp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.038, 24),
    new THREE.MeshStandardMaterial({color: 0xf3d44c, roughness: 0.25}),
  );
  lemonGroup.add(rind, pith, pulp);
  lemonGroup.position.set(-0.36, 0.72, 0.16);
  lemonGroup.rotation.set(0.55, 0.3, -0.65);
  lemonGroup.visible = false;
  root.add(lemonGroup);

  // === Toppings: Golden Honey Swirl ===
  const honeyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.34, 0.06),
    new THREE.Vector3(0.05, 0.28, 0.16),
    new THREE.Vector3(0.16, 0.20, -0.06),
    new THREE.Vector3(-0.08, 0.14, -0.14),
  ]);
  const honeyGroup = new THREE.Group();
  const honeyTube = new THREE.Mesh(
    new THREE.TubeGeometry(honeyCurve, compactMode ? 18 : 28, 0.018, 8, false),
    liteShader
      ? new THREE.MeshStandardMaterial({
          color: 0xe29d23,
          roughness: 0.2,
          transparent: true,
          opacity: 0.85,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xe29d23,
          roughness: 0.18,
          clearcoat: 1,
          transparent: true,
          opacity: 0.85,
        }),
  );
  honeyGroup.add(honeyTube);
  honeyGroup.visible = false;
  root.add(honeyGroup);

  // === Toppings: Osmanthus Floating Petals ===
  const osmanthusGroup = new THREE.Group();
  osmanthusGroup.position.y = 0.67;
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xf4c752,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const petalGeo = new THREE.CircleGeometry(0.025, 6);
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const r = 0.08 + (i % 3) * 0.08;
    p.position.set(Math.cos(a) * r, 0.004, Math.sin(a) * r);
    p.rotation.x = -Math.PI / 2;
    p.frustumCulled = false;
    osmanthusGroup.add(p);
  }
  osmanthusGroup.visible = false;
  root.add(osmanthusGroup);

  // === Toppings: Strawberry Puree Layer & Berry Garnish ===
  const strawberryGroup = new THREE.Group();
  const berryLayerMat = liteShader
    ? new THREE.MeshStandardMaterial({
        color: 0xd95670,
        roughness: 0.24,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xd95670,
        roughness: 0.22,
        clearcoat: 0.65,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
  const berryBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.282, 0.248, 0.115, compactMode ? 22 : 32),
    berryLayerMat,
  );
  berryBase.position.y = 0.175;
  berryBase.renderOrder = 2;
  berryBase.frustumCulled = false;
  strawberryGroup.add(berryBase);

  const berryBody = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.14, compactMode ? 12 : 16),
    new THREE.MeshStandardMaterial({color: 0xd1364f, roughness: 0.45}),
  );
  berryBody.rotation.x = Math.PI;
  berryBody.position.set(0.34, 0.76, 0.15);
  berryBody.rotation.z = -0.35;
  berryBody.frustumCulled = false;
  strawberryGroup.add(berryBody);

  const berryLeaf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.02, 0.02, 6),
    new THREE.MeshStandardMaterial({color: 0x458038, roughness: 0.6}),
  );
  berryLeaf.position.set(0.36, 0.82, 0.15);
  berryLeaf.rotation.z = -0.35;
  berryLeaf.frustumCulled = false;
  strawberryGroup.add(berryLeaf);
  strawberryGroup.visible = false;
  root.add(strawberryGroup);

  // === Toppings: Brown Sugar Caramel Layer & Tapioca/Sugar Pearls ===
  const brownSugarGroup = new THREE.Group();
  const caramelLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.282, 0.248, 0.115, compactMode ? 22 : 32),
    liteShader
      ? new THREE.MeshStandardMaterial({
          color: 0x7a4218,
          roughness: 0.2,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x7a4218,
          roughness: 0.18,
          clearcoat: 0.85,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        }),
  );
  caramelLayer.position.y = 0.175;
  caramelLayer.renderOrder = 2;
  caramelLayer.frustumCulled = false;
  brownSugarGroup.add(caramelLayer);

  const pearlMat = liteShader
    ? new THREE.MeshStandardMaterial({
        color: 0x3b200d,
        roughness: 0.18,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0x3b200d,
        roughness: 0.15,
        clearcoat: 0.9,
      });
  const pearlGeo = new THREE.SphereGeometry(0.038, 12, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pearl = new THREE.Mesh(pearlGeo, pearlMat);
    pearl.position.set(
      Math.cos(a) * 0.17,
      0.15 + (i % 2) * 0.03,
      Math.sin(a) * 0.17,
    );
    pearl.renderOrder = 2;
    brownSugarGroup.add(pearl);
  }
  brownSugarGroup.visible = false;
  root.add(brownSugarGroup);

  // === Toppings: Cinnamon Stick & Pumpkin Spice Garnish ===
  const cinnamonGroup = new THREE.Group();
  const cinnamonBarkMat = new THREE.MeshStandardMaterial({
    color: 0x7b421f,
    roughness: 0.82,
    metalness: 0.02,
  });
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.038, 0.62, 12),
    cinnamonBarkMat,
  );
  stick.position.set(0.24, 0.64, 0.06);
  stick.rotation.set(0.2, 0.15, -1.08);
  stick.castShadow = true;
  cinnamonGroup.add(stick);

  const spiceDotGeo = new THREE.SphereGeometry(0.014, 8, 8);
  const spiceDotMat = new THREE.MeshStandardMaterial({
    color: 0x994a1c,
    roughness: 0.9,
  });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const dot = new THREE.Mesh(spiceDotGeo, spiceDotMat);
    dot.scale.set(1.2, 0.35, 1.2);
    dot.position.set(Math.cos(a) * 0.13, 0.675, Math.sin(a) * 0.13);
    cinnamonGroup.add(dot);
  }
  cinnamonGroup.visible = false;
  root.add(cinnamonGroup);

  // === Toppings: Creamy Milk Foam Cap ===
  const milkFoamGroup = new THREE.Group();
  milkFoamGroup.position.y = 0.67;
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7ee,
    roughness: 0.72,
    metalness: 0,
  });
  const foamCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.405, 0.055, 36),
    foamMat,
  );
  foamCap.renderOrder = 5;
  milkFoamGroup.add(foamCap);

  const foamCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.32),
    foamMat,
  );
  foamCrown.scale.y = 0.28;
  foamCrown.position.y = -0.04;
  foamCrown.renderOrder = 5;
  milkFoamGroup.add(foamCrown);

  // Delicate green matcha art leaf on foam
  const artDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.12, 16),
    new THREE.MeshStandardMaterial({
      color: 0x629b45,
      roughness: 0.78,
      side: THREE.DoubleSide,
    }),
  );
  artDisc.rotation.x = -Math.PI / 2;
  artDisc.position.y = 0.068;
  artDisc.renderOrder = 5;
  artDisc.frustumCulled = false;
  milkFoamGroup.add(artDisc);

  milkFoamGroup.visible = false;
  root.add(milkFoamGroup);

  // === Toppings: Fresh Mint Sprig (shared leaf geometry) ===
  const mintGroup = new THREE.Group();
  mintGroup.position.set(0.08, 0.68, 0.12);
  const mintMat = new THREE.MeshStandardMaterial({
    color: 0x438a4b,
    roughness: 0.55,
  });
  const mintLeafGeo = new THREE.SphereGeometry(0.055, compactMode ? 8 : 10, compactMode ? 8 : 10);
  const leafAngles = [-0.6, 0.1, 0.8];
  leafAngles.forEach((a, idx) => {
    const leaf = new THREE.Mesh(mintLeafGeo, mintMat);
    leaf.scale.set(1.4, 0.22, 0.78);
    leaf.position.set(
      Math.cos(a) * 0.06,
      0.015 + idx * 0.008,
      Math.sin(a) * 0.06,
    );
    leaf.rotation.set(0.2, -a, 0.15);
    mintGroup.add(leaf);
  });
  mintGroup.visible = false;
  root.add(mintGroup);

  // Invisible raycast proxy for easy click-to-steep interaction
  const clickProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.45, 0.9, 16),
    new THREE.MeshBasicMaterial({visible: false}),
  );
  clickProxy.position.y = 0.45;
  clickProxy.userData = {interactId: 'vessel'};
  root.add(clickProxy);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {
    root,
    ceramicGroup,
    ceramicBodyMat,
    ceramicHandleMat,
    saucerMesh,
    chawanGroup,
    chawanBodyMat,
    chawanRimMat,
    kintsugiSeam,
    glassGroup,
    liquidGroup,
    liquidMesh,
    liquidMaterial,
    leavesGroup,
    leafMeshes,
    leafMaterial,
    iceGroup,
    iceCubes,
    lemonGroup,
    honeyGroup,
    osmanthusGroup,
    strawberryGroup,
    brownSugarGroup,
    cinnamonGroup,
    milkFoamGroup,
    mintGroup,
    clickProxy,
  };
}

export function createKettleGroup(
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  compactMode = false,
): KettleHandles {
  const root = new THREE.Group();
  root.position.set(1.12, 0, -0.15);

  root.add(makeContactShadow(1.45, shadowTex, 0.5));

  const stand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.50, 0.06, compactMode ? 20 : 32),
    new THREE.MeshStandardMaterial({
      map: walnutTex,
      roughness: 0.72,
      metalness: 0.02,
    }),
  );
  stand.position.y = 0.03;
  stand.receiveShadow = true;
  root.add(stand);

  // Articulated Kettle Body Group (lifts & tilts during pouring)
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.06, 0);

  const castIronMat = new THREE.MeshStandardMaterial({
    color: 0x262c28,
    roughness: 0.66,
    metalness: 0.35,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c4c,
    roughness: 0.22,
    metalness: 0.85,
  });

  const kettlePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.44, 0.14),
    new THREE.Vector2(0.46, 0.34),
    new THREE.Vector2(0.36, 0.52),
    new THREE.Vector2(0.24, 0.58),
    new THREE.Vector2(0, 0.58),
  ];
  const potBody = new THREE.Mesh(
    new THREE.LatheGeometry(kettlePts, compactMode ? 22 : 36),
    castIronMat,
  );
  potBody.castShadow = true;
  potBody.receiveShadow = true;
  bodyGroup.add(potBody);

  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.25, 0.04, compactMode ? 18 : 28),
    brassMat,
  );
  lid.position.y = 0.59;
  bodyGroup.add(lid);

  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, compactMode ? 10 : 16, compactMode ? 10 : 16),
    brassMat,
  );
  knob.position.y = 0.65;
  bodyGroup.add(knob);

  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, 0.22, 0),
    new THREE.Vector3(-0.56, 0.34, 0),
    new THREE.Vector3(-0.66, 0.58, 0),
    new THREE.Vector3(-0.75, 0.64, 0),
  ]);
  const spout = new THREE.Mesh(
    new THREE.TubeGeometry(spoutCurve, compactMode ? 16 : 24, 0.036, compactMode ? 8 : 12, false),
    castIronMat,
  );
  spout.castShadow = true;
  bodyGroup.add(spout);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.38, 0.42, 0),
    new THREE.Vector3(0.32, 0.84, 0),
    new THREE.Vector3(0, 0.94, 0),
    new THREE.Vector3(-0.30, 0.80, 0),
    new THREE.Vector3(-0.34, 0.44, 0),
  ]);
  const handle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, compactMode ? 18 : 28, 0.026, compactMode ? 7 : 10, false),
    brassMat,
  );
  handle.castShadow = true;
  bodyGroup.add(handle);

  const streamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.76, 0.62, 0),
    new THREE.Vector3(-0.92, 0.40, 0),
    new THREE.Vector3(-1.02, -0.25, 0),
  ]);
  const streamMesh = new THREE.Mesh(
    new THREE.TubeGeometry(streamCurve, compactMode ? 14 : 20, 0.024, compactMode ? 7 : 10, false),
    compactMode
      ? new THREE.MeshStandardMaterial({
          color: 0xe6f4fa,
          roughness: 0.12,
          transparent: true,
          opacity: 0.78,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xe6f4fa,
          roughness: 0.08,
          transparent: true,
          opacity: 0.78,
          clearcoat: 1,
        }),
  );
  streamMesh.visible = false;
  streamMesh.frustumCulled = false;
  potBody.frustumCulled = false;
  lid.frustumCulled = false;
  knob.frustumCulled = false;
  spout.frustumCulled = false;
  handle.frustumCulled = false;
  bodyGroup.add(streamMesh);

  root.add(bodyGroup);

  const clickProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.0, 12),
    new THREE.MeshBasicMaterial({visible: false}),
  );
  clickProxy.position.y = 0.5;
  clickProxy.userData = {interactId: 'kettle'};
  root.add(clickProxy);

  return {root, bodyGroup, streamMesh, clickProxy};
}

export function createChasenGroup(
  ceramicTex: THREE.CanvasTexture,
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  compactMode = false,
): ChasenHandles {
  const root = new THREE.Group();

  // 1. Chasen + Ceramic Stand (front-right of tray)
  const whiskStandRoot = new THREE.Group();
  whiskStandRoot.position.set(1.18, 0, 0.72);
  whiskStandRoot.add(makeContactShadow(0.65, shadowTex, 0.45));

  const holderPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.14, 0),
    new THREE.Vector2(0.15, 0.14),
    new THREE.Vector2(0.09, 0.24),
    new THREE.Vector2(0.12, 0.30),
    new THREE.Vector2(0, 0.30),
  ];
  const holder = new THREE.Mesh(
    new THREE.LatheGeometry(holderPts, compactMode ? 16 : 24),
    new THREE.MeshStandardMaterial({
      color: 0xdfe5da,
      map: ceramicTex,
      roughness: 0.32,
      metalness: 0.03,
    }),
  );
  holder.castShadow = true;
  whiskStandRoot.add(holder);

  const whiskGroup = new THREE.Group();
  whiskGroup.position.y = 0.16;
  const bambooMat = new THREE.MeshStandardMaterial({
    color: 0xd5bc8a,
    roughness: 0.72,
    metalness: 0,
  });

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.05, 0.22, compactMode ? 12 : 16),
    bambooMat,
  );
  handle.position.y = 0.34;
  whiskGroup.add(handle);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.012, 6, compactMode ? 14 : 20),
    new THREE.MeshStandardMaterial({color: 0x2b2520, roughness: 0.8}),
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.24;
  whiskGroup.add(collar);

  const tines = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.135, 0.26, compactMode ? 14 : 20, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xdcc596,
      roughness: 0.76,
      side: THREE.DoubleSide,
    }),
  );
  tines.position.y = 0.12;
  whiskGroup.add(tines);

  whiskStandRoot.add(whiskGroup);
  root.add(whiskStandRoot);

  // 2. Lacquered Natsume Matcha Powder Caddy (back-left of tray)
  const caddyGroup = new THREE.Group();
  caddyGroup.position.set(-1.26, 0, -0.45);
  caddyGroup.add(makeContactShadow(0.75, shadowTex, 0.45));

  const lacquerMat = compactMode
    ? new THREE.MeshStandardMaterial({
        color: 0x231d19,
        roughness: 0.22,
        metalness: 0.08,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0x231d19,
        roughness: 0.2,
        metalness: 0.08,
        clearcoat: 0.9,
      });
  const caddyPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.24, 0.18),
    new THREE.Vector2(0.23, 0.36),
    new THREE.Vector2(0.19, 0.38),
    new THREE.Vector2(0, 0.38),
  ];
  const caddyBody = new THREE.Mesh(
    new THREE.LatheGeometry(caddyPts, compactMode ? 20 : 32),
    lacquerMat,
  );
  caddyBody.castShadow = true;
  caddyGroup.add(caddyBody);

  const goldBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.232, 0.008, 6, compactMode ? 20 : 32),
    new THREE.MeshStandardMaterial({
      color: 0xd4a948,
      metalness: 0.85,
      roughness: 0.22,
    }),
  );
  goldBand.rotation.x = Math.PI / 2;
  goldBand.position.y = 0.27;
  caddyGroup.add(goldBand);

  root.add(caddyGroup);

  // 3. Curved Bamboo Chashaku Scoop + Resting Tray (front-left)
  const chashakuGroup = new THREE.Group();
  chashakuGroup.position.set(-1.18, 0, 0.62);

  const rest = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.035, 0.12),
    new THREE.MeshStandardMaterial({map: walnutTex, roughness: 0.7}),
  );
  rest.position.y = 0.018;
  chashakuGroup.add(rest);

  const scoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0.055, 0),
    new THREE.Vector3(0.05, 0.065, 0),
    new THREE.Vector3(0.26, 0.075, 0),
    new THREE.Vector3(0.33, 0.04, 0),
  ]);
  const scoopStick = new THREE.Mesh(
    new THREE.TubeGeometry(scoopCurve, compactMode ? 12 : 20, 0.016, 6, false),
    bambooMat,
  );
  scoopStick.scale.set(1, 0.45, 1.45);
  scoopStick.rotation.y = 0.35;
  chashakuGroup.add(scoopStick);

  const powderPinch = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 8, 8),
    new THREE.MeshStandardMaterial({color: 0x5c9642, roughness: 0.9}),
  );
  powderPinch.scale.set(1.2, 0.55, 0.9);
  powderPinch.position.set(0.26, 0.04, -0.09);
  chashakuGroup.add(powderPinch);

  root.add(chashakuGroup);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {root, whiskGroup, caddyGroup, chashakuGroup};
}

export function createEquipmentRig(
  ceramicTex: THREE.CanvasTexture,
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  isSoftwareGl: boolean,
  compactMode = false,
): EquipmentRigHandles {
  const root = new THREE.Group();
  const segMd = compactMode ? 20 : 32;
  const segSm = compactMode ? 16 : 24;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd3d8dc,
    metalness: 0.88,
    roughness: 0.24,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c4c,
    metalness: 0.85,
    roughness: 0.24,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.68,
    metalness: 0.02,
  });
  const liteShader = isSoftwareGl || compactMode;
  const glassMat = liteShader
    ? new THREE.MeshStandardMaterial({
        color: 0xeaf2ef,
        metalness: 0.05,
        roughness: 0.14,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.08,
        transmission: 0.76,
        transparent: true,
        opacity: 0.92,
        ior: 1.5,
        clearcoat: 1,
        depthWrite: false,
      });

  // =========================================================
  // 1. Milk Frother Pitcher + Frother Wand Set (milk-frother)
  // =========================================================
  const frotherSet = new THREE.Group();

  // Stainless Steel Milk Pitcher at back-left
  const pitcher = new THREE.Group();
  pitcher.position.set(-1.24, 0, -0.45);
  pitcher.add(makeContactShadow(0.85, shadowTex, 0.45));

  const pitcherPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.25, 0.28),
    new THREE.Vector2(0.21, 0.54),
    new THREE.Vector2(0.24, 0.58),
    new THREE.Vector2(0.20, 0.58),
    new THREE.Vector2(0, 0.04),
  ];
  const pitcherBody = new THREE.Mesh(
    new THREE.LatheGeometry(pitcherPts, segMd),
    steelMat,
  );
  pitcherBody.castShadow = true;
  pitcher.add(pitcherBody);

  const pitcherHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.21, 0.48, 0),
    new THREE.Vector3(0.36, 0.44, 0),
    new THREE.Vector3(0.35, 0.18, 0),
    new THREE.Vector3(0.24, 0.12, 0),
  ]);
  const pitcherHandle = new THREE.Mesh(
    new THREE.TubeGeometry(pitcherHandleCurve, compactMode ? 12 : 18, 0.022, 8, false),
    steelMat,
  );
  pitcher.add(pitcherHandle);

  const milkInside = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.04, segSm),
    new THREE.MeshStandardMaterial({color: 0xf7f3ea, roughness: 0.3}),
  );
  milkInside.position.y = 0.44;
  pitcher.add(milkInside);
  frotherSet.add(pitcher);

  // Handheld Milk Frother on Walnut Stand at front-right
  const frotherStand = new THREE.Group();
  frotherStand.position.set(1.22, 0, 0.72);
  frotherStand.add(makeContactShadow(0.55, shadowTex, 0.42));

  const basePad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.05, segSm),
    walnutMat,
  );
  basePad.position.y = 0.025;
  frotherStand.add(basePad);

  const frotherWand = new THREE.Group();
  frotherWand.position.y = 0.05;
  const wandHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.038, 0.32, compactMode ? 12 : 16),
    walnutMat,
  );
  wandHandle.position.y = 0.44;
  wandHandle.castShadow = true;
  frotherWand.add(wandHandle);

  const wandShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.28, 8),
    steelMat,
  );
  wandShaft.position.y = 0.16;
  frotherWand.add(wandShaft);

  const wandCoil = new THREE.Mesh(
    new THREE.TorusGeometry(0.05, 0.008, 6, compactMode ? 14 : 20),
    steelMat,
  );
  wandCoil.rotation.x = Math.PI / 2;
  wandCoil.position.y = 0.025;
  frotherWand.add(wandCoil);

  frotherStand.add(frotherWand);
  frotherSet.add(frotherStand);
  frotherSet.visible = false;
  root.add(frotherSet);

  // =========================================================
  // 2. Yixing Clay Teapot & Bamboo Strainer (clay-teapot)
  // =========================================================
  const clayTeapotSet = new THREE.Group();
  const clayMat = new THREE.MeshStandardMaterial({
    color: 0x8f4c36,
    map: ceramicTex,
    roughness: 0.68,
    metalness: 0.04,
  });

  const teapot = new THREE.Group();
  teapot.position.set(-1.24, 0, -0.38);
  teapot.add(makeContactShadow(0.95, shadowTex, 0.48));

  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.36, 0.16),
    new THREE.Vector2(0.34, 0.34),
    new THREE.Vector2(0.20, 0.44),
    new THREE.Vector2(0, 0.44),
  ];
  const clayBody = new THREE.Mesh(new THREE.LatheGeometry(potPts, segMd), clayMat);
  clayBody.castShadow = true;
  teapot.add(clayBody);

  const clayLid = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, segSm, compactMode ? 8 : 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    clayMat,
  );
  clayLid.position.y = 0.40;
  teapot.add(clayLid);

  const clayFinial = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 12),
    clayMat,
  );
  clayFinial.position.y = 0.59;
  teapot.add(clayFinial);

  const claySpoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.31, 0.18, 0),
    new THREE.Vector3(0.46, 0.28, 0),
    new THREE.Vector3(0.52, 0.40, 0),
  ]);
  const claySpout = new THREE.Mesh(
    new THREE.TubeGeometry(claySpoutCurve, 16, 0.032, 10, false),
    clayMat,
  );
  teapot.add(claySpout);

  const clayHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.28, 0.36, 0),
    new THREE.Vector3(-0.48, 0.34, 0),
    new THREE.Vector3(-0.46, 0.14, 0),
    new THREE.Vector3(-0.26, 0.10, 0),
  ]);
  const clayHandle = new THREE.Mesh(
    new THREE.TubeGeometry(clayHandleCurve, 16, 0.028, 10, false),
    clayMat,
  );
  teapot.add(clayHandle);
  teapot.rotation.y = -0.35;
  clayTeapotSet.add(teapot);

  // Bamboo Strainer resting on left-front
  const strainer = new THREE.Group();
  strainer.position.set(-1.14, 0.04, 0.62);
  const bambooMat = new THREE.MeshStandardMaterial({
    color: 0xd4b67d,
    roughness: 0.74,
  });
  const strainerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.02, 10, 28),
    bambooMat,
  );
  strainerRim.rotation.x = Math.PI / 2;
  strainer.add(strainerRim);

  const strainerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({
      color: 0xc2a26b,
      roughness: 0.85,
      wireframe: true,
    }),
  );
  strainer.add(strainerMesh);

  const strainerStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.022, 0.34, 10),
    bambooMat,
  );
  strainerStem.rotation.z = Math.PI / 2;
  strainerStem.position.set(-0.34, 0, 0);
  strainer.add(strainerStem);
  clayTeapotSet.add(strainer);

  clayTeapotSet.visible = false;
  root.add(clayTeapotSet);

  // =========================================================
  // 3. Traditional Cloth Tea Filter & Brass Pitcher (strainer-kettle)
  // =========================================================
  const strainerSet = new THREE.Group();
  const clothHolder = new THREE.Group();
  clothHolder.position.set(-1.20, 0, -0.36);
  clothHolder.add(makeContactShadow(0.85, shadowTex, 0.45));

  const tallMug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.21, 0.62, 28),
    steelMat,
  );
  tallMug.position.y = 0.31;
  tallMug.castShadow = true;
  clothHolder.add(tallMug);

  const clothRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.016, 10, 28),
    brassMat,
  );
  clothRing.rotation.x = Math.PI / 2;
  clothRing.position.y = 0.63;
  clothHolder.add(clothRing);

  const clothBag = new THREE.Mesh(
    new THREE.ConeGeometry(0.21, 0.38, 22, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xd9b38c,
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),
  );
  clothBag.rotation.x = Math.PI;
  clothBag.position.y = 0.44;
  clothHolder.add(clothBag);

  const clothHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.32, 8),
    steelMat,
  );
  clothHandle.rotation.z = Math.PI / 2;
  clothHandle.position.set(0.38, 0.63, 0);
  clothHolder.add(clothHandle);

  strainerSet.add(clothHolder);
  strainerSet.visible = false;
  root.add(strainerSet);

  // =========================================================
  // 4. Glass Herbal Infuser & Honey Dipper (herbal-infuser)
  // =========================================================
  const herbalInfuserSet = new THREE.Group();
  const herbalPot = new THREE.Group();
  herbalPot.position.set(-1.22, 0, -0.38);
  herbalPot.add(makeContactShadow(0.9, shadowTex, 0.45));

  const glassBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, compactMode ? 20 : 28, compactMode ? 14 : 20),
    glassMat,
  );
  glassBowl.scale.set(1, 0.85, 1);
  glassBowl.position.y = 0.28;
  glassBowl.renderOrder = 10;
  herbalPot.add(glassBowl);

  const herbalInfuseTea = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, compactMode ? 18 : 24, compactMode ? 12 : 16, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.75),
    liteShader
      ? new THREE.MeshStandardMaterial({
          color: 0xe6c86e,
          roughness: 0.16,
          transparent: true,
          opacity: 0.84,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xe6c86e,
          roughness: 0.12,
          transparent: true,
          opacity: 0.84,
        }),
  );
  herbalInfuseTea.scale.set(1, 0.82, 1);
  herbalInfuseTea.position.y = 0.26;
  herbalInfuseTea.renderOrder = 3;
  herbalPot.add(herbalInfuseTea);

  const bambooLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.19, 0.05, 24),
    walnutMat,
  );
  bambooLid.position.y = 0.53;
  herbalPot.add(bambooLid);
  herbalInfuserSet.add(herbalPot);

  // Honey Dipper on front-left
  const dipper = new THREE.Group();
  dipper.position.set(-1.14, 0.04, 0.62);
  const dipperRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.44, 10),
    walnutMat,
  );
  dipperRod.rotation.z = Math.PI / 2;
  dipper.add(dipperRod);
  const dipperRingGeo = new THREE.TorusGeometry(0.036, 0.01, 6, compactMode ? 12 : 16);
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(dipperRingGeo, walnutMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = 0.17 + i * 0.022;
    dipper.add(ring);
  }
  herbalInfuserSet.add(dipper);
  herbalInfuserSet.visible = false;
  root.add(herbalInfuserSet);

  // =========================================================
  // 5. Cold-Drip Dew Glass Tower (cold-drip)
  // =========================================================
  const coldDripSet = new THREE.Group();
  const tower = new THREE.Group();
  tower.position.set(-1.24, 0, -0.35);
  tower.add(makeContactShadow(0.85, shadowTex, 0.45));

  const towerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.30, 0.05, 28),
    walnutMat,
  );
  towerBase.position.y = 0.025;
  tower.add(towerBase);

  const postLeft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.96, 12),
    walnutMat,
  );
  postLeft.position.set(-0.22, 0.50, 0);
  const postRight = postLeft.clone();
  postRight.position.x = 0.22;
  tower.add(postLeft, postRight);

  const topChamber = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.05, 0.32, compactMode ? 16 : 24),
    glassMat,
  );
  topChamber.position.y = 0.80;
  topChamber.renderOrder = 10;
  tower.add(topChamber);

  const bottomCarafe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.21, 0.36, compactMode ? 16 : 24),
    glassMat,
  );
  bottomCarafe.position.y = 0.24;
  bottomCarafe.renderOrder = 10;
  tower.add(bottomCarafe);

  const dripMatcha = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.18, compactMode ? 14 : 20),
    liteShader
      ? new THREE.MeshStandardMaterial({
          color: 0x5d9d47,
          roughness: 0.18,
          transparent: true,
          opacity: 0.88,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x5d9d47,
          roughness: 0.14,
          transparent: true,
          opacity: 0.88,
        }),
  );
  dripMatcha.position.y = 0.15;
  dripMatcha.renderOrder = 3;
  tower.add(dripMatcha);

  const coldDripDrop = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 8),
    liteShader
      ? new THREE.MeshStandardMaterial({
          color: 0x82c768,
          roughness: 0.12,
          transparent: true,
          opacity: 0.88,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0x82c768,
          roughness: 0.08,
          transparent: true,
          opacity: 0.88,
        }),
  );
  coldDripDrop.position.y = 0.55;
  tower.add(coldDripDrop);

  coldDripSet.add(tower);
  coldDripSet.visible = false;
  root.add(coldDripSet);

  // =========================================================
  // 6. Artisanal Bamboo Kettle & Charcoal Brazier (bamboo-kettle)
  // =========================================================
  const bambooKettleSet = new THREE.Group();
  const brazier = new THREE.Group();
  brazier.position.set(-1.22, 0, -0.36);
  brazier.add(makeContactShadow(0.92, shadowTex, 0.46));

  const brazierBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.34, 0.22, compactMode ? 14 : 22),
    new THREE.MeshStandardMaterial({color: 0x4b4640, roughness: 0.78}),
  );
  brazierBase.position.y = 0.11;
  const emberGlow = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.025, 6, 18),
    new THREE.MeshStandardMaterial({
      color: 0x6b2f1f,
      emissive: 0xff6e2b,
      emissiveIntensity: 0.55,
      roughness: 0.4,
    }),
  );
  emberGlow.rotation.x = Math.PI / 2;
  emberGlow.position.y = 0.225;
  const bKettleBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, compactMode ? 14 : 20, compactMode ? 10 : 14),
    new THREE.MeshStandardMaterial({color: 0x5c7244, roughness: 0.54}),
  );
  bKettleBody.scale.set(1, 0.76, 1);
  bKettleBody.position.y = 0.41;
  const bKettleLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 0.04, 14),
    walnutMat,
  );
  bKettleLid.position.y = 0.62;
  const bHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.48, 0),
    new THREE.Vector3(-0.14, 0.78, 0),
    new THREE.Vector3(0.14, 0.78, 0),
    new THREE.Vector3(0.22, 0.48, 0),
  ]);
  const bHandle = new THREE.Mesh(
    new THREE.TubeGeometry(bHandleCurve, 14, 0.024, 8, false),
    bambooMat,
  );
  brazier.add(brazierBase, emberGlow, bKettleBody, bKettleLid, bHandle);
  bambooKettleSet.add(brazier);
  bambooKettleSet.visible = false;
  root.add(bambooKettleSet);

  // =========================================================
  // 7. Side-Handle Japanese Kyusu Clay Teapot (kyusu-pot)
  // =========================================================
  const kyusuPotSet = new THREE.Group();
  const kyusu = new THREE.Group();
  kyusu.position.set(-1.22, 0, -0.34);
  kyusu.add(makeContactShadow(0.92, shadowTex, 0.48));
  const kyusuMat = new THREE.MeshStandardMaterial({
    color: 0x8b4432,
    roughness: 0.52,
    metalness: 0.05,
  });
  const kyusuBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, compactMode ? 16 : 22, compactMode ? 12 : 16),
    kyusuMat,
  );
  kyusuBody.scale.set(1.06, 0.64, 1.06);
  kyusuBody.position.y = 0.21;
  const kyusuLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.19, 0.05, 16),
    kyusuMat,
  );
  kyusuLid.position.y = 0.40;
  const kyusuKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), kyusuMat);
  kyusuKnob.position.y = 0.45;
  const kyusuSideHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.048, 0.42, 10),
    kyusuMat,
  );
  kyusuSideHandle.rotation.x = Math.PI / 2;
  kyusuSideHandle.position.set(0, 0.25, 0.42);
  const kyusuSpout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.058, 0.26, 10),
    kyusuMat,
  );
  kyusuSpout.rotation.z = -1.12;
  kyusuSpout.position.set(0.34, 0.26, 0);
  kyusu.add(kyusuBody, kyusuLid, kyusuKnob, kyusuSideHandle, kyusuSpout);
  kyusuPotSet.add(kyusu);
  kyusuPotSet.visible = false;
  root.add(kyusuPotSet);

  // =========================================================
  // 8. Glass Vacuum Siphon Brewer (siphon-brewer)
  // =========================================================
  const siphonBrewerSet = new THREE.Group();
  const siphon = new THREE.Group();
  siphon.position.set(-1.22, 0, -0.34);
  siphon.add(makeContactShadow(0.85, shadowTex, 0.45));
  const siphonBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.27, 0.08, 16),
    brassMat,
  );
  siphonBase.position.y = 0.04;
  const siphonPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.88, 10),
    brassMat,
  );
  siphonPost.position.set(-0.18, 0.48, 0);
  const lowerGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, compactMode ? 14 : 20, compactMode ? 12 : 16),
    glassMat,
  );
  lowerGlobe.position.y = 0.30;
  lowerGlobe.renderOrder = 10;
  const upperChamber = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.36, compactMode ? 14 : 20),
    glassMat,
  );
  upperChamber.position.y = 0.78;
  upperChamber.renderOrder = 10;
  const upperLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.12, 0.20, 14),
    new THREE.MeshStandardMaterial({
      color: 0xc27b35,
      roughness: 0.16,
      transparent: true,
      opacity: 0.85,
    }),
  );
  upperLiquid.position.y = 0.72;
  upperLiquid.renderOrder = 3;
  const siphonNeck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10),
    brassMat,
  );
  siphonNeck.position.y = 0.54;
  siphon.add(siphonBase, siphonPost, lowerGlobe, upperChamber, upperLiquid, siphonNeck);
  siphonBrewerSet.add(siphon);
  siphonBrewerSet.visible = false;
  root.add(siphonBrewerSet);

  // =========================================================
  // 9. Antique Brass Samovar Urn (samovar-urn)
  // =========================================================
  const samovarUrnSet = new THREE.Group();
  const samovar = new THREE.Group();
  samovar.position.set(-1.24, 0, -0.36);
  samovar.add(makeContactShadow(0.92, shadowTex, 0.48));
  const urnFoot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), brassMat);
  urnFoot.position.y = 0.04;
  const urnStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.14, 0.18, 14),
    brassMat,
  );
  urnStem.position.y = 0.17;
  const urnBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.19, 0.54, compactMode ? 14 : 22),
    brassMat,
  );
  urnBody.position.y = 0.52;
  const urnCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.20, 0.14, 14),
    brassMat,
  );
  urnCrown.position.y = 0.86;
  const urnTopPot = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 10),
    new THREE.MeshStandardMaterial({color: 0xf4eee0, roughness: 0.3}),
  );
  urnTopPot.scale.set(1, 0.8, 1);
  urnTopPot.position.y = 1.02;
  const spigot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.024, 0.16, 8),
    brassMat,
  );
  spigot.rotation.x = Math.PI / 2;
  spigot.position.set(0, 0.36, 0.26);
  samovar.add(urnFoot, urnStem, urnBody, urnCrown, urnTopPot, spigot);
  samovarUrnSet.add(samovar);
  samovarUrnSet.visible = false;
  root.add(samovarUrnSet);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {
    root,
    frotherSet,
    frotherWand,
    clayTeapotSet,
    strainerSet,
    herbalInfuserSet,
    coldDripSet,
    coldDripDrop,
    bambooKettleSet,
    kyusuPotSet,
    siphonBrewerSet,
    samovarUrnSet,
  };
}

export function createShopMenuBoardSystem(
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  menuBoardTex: THREE.CanvasTexture,
  compactMode = false,
): ShopMenuBoardHandles {
  const root = new THREE.Group();
  const clickProxies: THREE.Mesh[] = [];

  const frameMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.56,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89d54,
    metalness: 0.85,
    roughness: 0.24,
  });
  const sheetMat = new THREE.MeshStandardMaterial({
    map: menuBoardTex,
    roughness: 0.72,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 1. Hand-Sized Countertop Double-Sided Standing Tea Menu Board (restored to original spot)
  const counterStand = new THREE.Group();
  counterStand.position.set(1.18, 0, 0.08);
  counterStand.rotation.y = -0.30;
  counterStand.scale.setScalar(0.46);

  counterStand.add(makeContactShadow(0.82, shadowTex, 0.45));

  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.05, 0.24),
    frameMat,
  );
  standBase.position.y = 0.025;
  standBase.castShadow = !compactMode;
  standBase.receiveShadow = true;
  counterStand.add(standBase);

  const standBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.70, 0.88, 0.045),
    frameMat,
  );
  standBoard.position.y = 0.49;
  standBoard.castShadow = !compactMode;
  standBoard.receiveShadow = true;
  counterStand.add(standBoard);

  // Brass corner brackets on tabletop menu stand
  const cornerPinGeo = new THREE.BoxGeometry(0.055, 0.055, 0.052);
  for (const [cx, cy] of [
    [-0.33, 0.90],
    [0.33, 0.90],
    [-0.33, 0.08],
    [0.33, 0.08],
  ] as [number, number][]) {
    const pin = new THREE.Mesh(cornerPinGeo, brassMat);
    pin.position.set(cx, cy, 0);
    counterStand.add(pin);
  }

  const counterFaceGeo = new THREE.PlaneGeometry(0.62, 0.78);
  const counterFaceFront = new THREE.Mesh(counterFaceGeo, sheetMat);
  counterFaceFront.position.set(0, 0.49, 0.025);
  const counterFaceBack = new THREE.Mesh(counterFaceGeo, sheetMat);
  counterFaceBack.position.set(0, 0.49, -0.025);
  counterFaceBack.rotation.y = Math.PI;
  counterStand.add(counterFaceFront, counterFaceBack);

  const counterProxy = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 1.0, 0.32),
    new THREE.MeshBasicMaterial({visible: false}),
  );
  counterProxy.position.y = 0.49;
  counterProxy.userData = {interactId: 'menu-board'};
  counterStand.add(counterProxy);
  clickProxies.push(counterProxy);

  root.add(counterStand);

  // 2. Large Wall-Mounted Wooden Tea Menu Board (Back-Right Wall near Customer Walkway)

  const wallBoard = new THREE.Group();
  wallBoard.position.set(3.38, 1.48, -3.03);

  const wallFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 1.72, 0.06),
    frameMat,
  );
  wallFrame.castShadow = !compactMode;
  wallFrame.receiveShadow = true;
  wallBoard.add(wallFrame);

  const wallHeaderBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.44, 0.08, 0.085),
    frameMat,
  );
  wallHeaderBar.position.y = 0.87;
  wallBoard.add(wallHeaderBar);

  const wallCornerGeo = new THREE.BoxGeometry(0.08, 0.08, 0.07);
  for (const [cx, cy] of [
    [-0.66, 0.82],
    [0.66, 0.82],
    [-0.66, -0.82],
    [0.66, -0.82],
  ] as [number, number][]) {
    const pin = new THREE.Mesh(wallCornerGeo, brassMat);
    pin.position.set(cx, cy, 0);
    wallBoard.add(pin);
  }

  const wallSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.56),
    sheetMat,
  );
  wallSheet.position.z = 0.033;
  wallBoard.add(wallSheet);

  const wallProxy = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 1.82, 0.24),
    new THREE.MeshBasicMaterial({visible: false}),
  );
  wallProxy.userData = {interactId: 'menu-board'};
  wallBoard.add(wallProxy);
  clickProxies.push(wallProxy);

  root.add(wallBoard);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {root, clickProxies};
}

export interface ShopRadioHandles {
  root: THREE.Group;
  clickProxy: THREE.Mesh;
  dialMat: THREE.MeshStandardMaterial;
  powerLedMat: THREE.MeshStandardMaterial;
  needleMesh: THREE.Mesh;
}

export function createShopRadioSystem(
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  compactMode = false,
): ShopRadioHandles {
  const root = new THREE.Group();
  // Grounded flush on the right side of the main tea counter beside the menu stand
  root.position.set(1.88, 0, -0.02);
  root.rotation.y = -0.36;

  root.add(makeContactShadow(0.56, shadowTex, 0.48));

  const cabinetMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.52,
    metalness: 0.05,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0xe7dec8,
    roughness: 0.58,
    metalness: 0.04,
  });
  const grilleClothMat = new THREE.MeshStandardMaterial({
    color: 0xd9cbb0,
    roughness: 0.92,
    metalness: 0.0,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89d54,
    metalness: 0.86,
    roughness: 0.24,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x3a2d22,
    roughness: 0.82,
    metalness: 0.05,
  });
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xf4dfb0,
    emissive: 0xf2ad49,
    emissiveIntensity: 0.65,
    roughness: 0.28,
    metalness: 0.05,
  });
  const powerLedMat = new THREE.MeshStandardMaterial({
    color: 0x455c47,
    emissive: 0x57c76d,
    emissiveIntensity: 1.25,
    roughness: 0.25,
    metalness: 0.1,
  });
  const needleMat = new THREE.MeshStandardMaterial({
    color: 0xc9412d,
    emissive: 0xa12f1d,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  // 4 small rubberized feet lifting cabinet cleanly off the wood surface
  const footGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.016, 8);
  for (const [fx, fz] of [
    [-0.17, -0.06],
    [0.17, -0.06],
    [-0.17, 0.06],
    [0.17, 0.06],
  ] as [number, number][]) {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, 0.008, fz);
    root.add(foot);
  }

  // Main walnut cabinet body
  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.23, 0.165),
    cabinetMat,
  );
  cabinet.position.set(0, 0.131, 0);
  cabinet.castShadow = !compactMode;
  cabinet.receiveShadow = true;
  root.add(cabinet);

  // Cream front bezel frame
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.39, 0.20, 0.016),
    bezelMat,
  );
  bezel.position.set(0, 0.131, 0.082);
  root.add(bezel);

  // Left woven speaker grille panel
  const grillePanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.165, 0.008),
    grilleClothMat,
  );
  grillePanel.position.set(-0.08, 0.131, 0.091);
  root.add(grillePanel);

  // Horizontal walnut slats across the speaker grille
  const slatGeo = new THREE.BoxGeometry(0.205, 0.008, 0.008);
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(slatGeo, cabinetMat);
    slat.position.set(-0.08, 0.066 + i * 0.026, 0.095);
    root.add(slat);
  }

  // Right-upper glowing tuning dial window
  const dialFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.145, 0.072, 0.01),
    footMat,
  );
  dialFrame.position.set(0.105, 0.172, 0.09);
  root.add(dialFrame);

  const dialGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.132, 0.056),
    dialMat,
  );
  dialGlass.position.set(0.105, 0.172, 0.0965);
  root.add(dialGlass);

  // Tick marks along bottom of dial window
  const tickGeo = new THREE.BoxGeometry(0.0028, 0.011, 0.002);
  for (let i = 0; i < 7; i++) {
    const tick = new THREE.Mesh(tickGeo, footMat);
    tick.position.set(0.055 + i * 0.0167, 0.155, 0.0975);
    root.add(tick);
  }

  // Sliding frequency needle inside dial window
  const needleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, 0.044, 0.004),
    needleMat,
  );
  needleMesh.position.set(0.055, 0.172, 0.0985);
  root.add(needleMesh);

  // Brass rotary tuning & volume knobs
  const knobSeg = compactMode ? 12 : 18;
  const knobGeo = new THREE.CylinderGeometry(0.024, 0.027, 0.024, knobSeg);
  knobGeo.rotateX(Math.PI / 2);
  const knobCapGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.006, knobSeg);
  knobCapGeo.rotateX(Math.PI / 2);

  for (const kx of [0.068, 0.142]) {
    const knob = new THREE.Mesh(knobGeo, brassMat);
    knob.position.set(kx, 0.09, 0.098);
    const cap = new THREE.Mesh(knobCapGeo, footMat);
    cap.position.set(kx, 0.09, 0.111);
    root.add(knob, cap);
  }

  // Tiny power indicator LED
  const powerLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.0075, 8, 8),
    powerLedMat,
  );
  powerLed.position.set(0.105, 0.123, 0.094);
  root.add(powerLed);

  // Top carrying handle (arch + brass brackets)
  const postGeo = new THREE.BoxGeometry(0.018, 0.032, 0.022);
  const leftPost = new THREE.Mesh(postGeo, brassMat);
  leftPost.position.set(-0.115, 0.26, 0);
  const rightPost = new THREE.Mesh(postGeo, brassMat);
  rightPost.position.set(0.115, 0.26, 0);
  const handleBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.248, 0.018, 0.022),
    cabinetMat,
  );
  handleBar.position.set(0, 0.28, 0);
  root.add(leftPost, rightPost, handleBar);

  // Slender angled telescopic brass antenna at back-right
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0.165, 0.246, -0.055);
  antennaGroup.rotation.z = -0.24;
  antennaGroup.rotation.x = -0.08;
  const antBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.013, 0.022, 8),
    brassMat,
  );
  antBase.position.y = 0.011;
  const antRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0032, 0.0052, 0.28, 6),
    brassMat,
  );
  antRod.position.y = 0.155;
  const antTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.0085, 8, 8),
    brassMat,
  );
  antTip.position.y = 0.295;
  antennaGroup.add(antBase, antRod, antTip);
  root.add(antennaGroup);

  // Simplified invisible click proxy for crisp touch/mouse raycasting
  const clickProxy = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.36, 0.28),
    new THREE.MeshBasicMaterial({visible: false}),
  );
  clickProxy.position.set(0, 0.17, 0);
  clickProxy.userData = {interactId: 'radio'};
  root.add(clickProxy);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {
    root,
    clickProxy,
    dialMat,
    powerLedMat,
    needleMesh,
  };
}

export interface ShopTurntableHandles {
  root: THREE.Group;
  clickProxy: THREE.Mesh;
  platterGroup: THREE.Group;
  tonearmGroup: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
}

export function createShopTurntableSystem(
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  compactMode = false,
): ShopTurntableHandles {
  const root = new THREE.Group();
  // Grounded flush on the left side of the main tea counter, balancing the vintage radio
  root.position.set(-1.92, 0, -0.02);
  root.rotation.y = 0.28;

  root.add(makeContactShadow(0.62, shadowTex, 0.46));

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.48,
    metalness: 0.05,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xbac0c4,
    metalness: 0.85,
    roughness: 0.25,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc89d54,
    metalness: 0.86,
    roughness: 0.24,
  });
  const vinylMat = new THREE.MeshStandardMaterial({
    color: 0x16181a,
    roughness: 0.22,
    metalness: 0.15,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xd98a4a,
    roughness: 0.55,
    metalness: 0.02,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x3b352d,
    emissive: 0xf4b24e,
    emissiveIntensity: 0,
    roughness: 0.25,
  });

  // 4 small isolation feet
  const footGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.018, 8);
  for (const [fx, fz] of [
    [-0.17, -0.13],
    [0.17, -0.13],
    [-0.17, 0.13],
    [0.17, 0.13],
  ] as [number, number][]) {
    const foot = new THREE.Mesh(footGeo, brassMat);
    foot.position.set(fx, 0.009, fz);
    root.add(foot);
  }

  // Walnut plinth base
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.072, 0.34),
    walnutMat,
  );
  plinth.position.set(0, 0.054, 0);
  plinth.castShadow = !compactMode;
  plinth.receiveShadow = true;
  root.add(plinth);

  // Subtle top deck rim plate
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(0.39, 0.008, 0.31),
    metalMat,
  );
  deck.position.set(0, 0.094, 0);
  root.add(deck);

  // Rotating platter + glossy vinyl record + warm amber paper label
  const platterGroup = new THREE.Group();
  platterGroup.position.set(-0.045, 0.098, 0.005);
  const segs = compactMode ? 20 : 32;
  const platter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.138, 0.142, 0.014, segs),
    metalMat,
  );
  platter.position.y = 0.007;
  const vinylDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.132, 0.005, segs),
    vinylMat,
  );
  vinylDisc.position.y = 0.017;
  const vinylLabel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.046, 0.006, compactMode ? 14 : 22),
    labelMat,
  );
  vinylLabel.position.y = 0.018;
  // Subtle gold marker dot so spinning motion reads clearly
  const labelDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.007, 0.007, 0.007, 8),
    brassMat,
  );
  labelDot.position.set(0.025, 0.019, 0);
  const spindle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.032, 8),
    brassMat,
  );
  spindle.position.y = 0.024;
  platterGroup.add(platter, vinylDisc, vinylLabel, labelDot, spindle);
  root.add(platterGroup);

  // Tonearm pivot + brass arm + headshell needle
  const tonearmGroup = new THREE.Group();
  tonearmGroup.position.set(0.135, 0.105, -0.095);
  const pivotBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.028, 0.032, 12),
    brassMat,
  );
  pivotBase.position.y = 0.016;
  const armBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0055, 0.0065, 0.21, 8),
    metalMat,
  );
  armBar.rotation.x = Math.PI / 2;
  armBar.position.set(0, 0.032, 0.088);
  const counterWeight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.024, 10),
    brassMat,
  );
  counterWeight.rotation.x = Math.PI / 2;
  counterWeight.position.set(0, 0.032, -0.026);
  const headShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.012, 0.038),
    brassMat,
  );
  headShell.position.set(0, 0.026, 0.195);
  tonearmGroup.add(pivotBase, armBar, counterWeight, headShell);
  root.add(tonearmGroup);

  // Speed/Power knob + tiny strobe LED
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.018, 12),
    brassMat,
  );
  knob.position.set(0.145, 0.106, 0.115);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), ledMat);
  led.position.set(-0.16, 0.104, 0.13);
  root.add(knob, led);

  // Simplified invisible click proxy
  const clickProxy = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.26, 0.42),
    new THREE.MeshBasicMaterial({visible: false}),
  );
  clickProxy.position.set(0, 0.12, 0);
  clickProxy.userData = {interactId: 'turntable'};
  root.add(clickProxy);

  root.traverse((obj) => {
    obj.frustumCulled = false;
  });

  return {
    root,
    clickProxy,
    platterGroup,
    tonearmGroup,
    ledMat,
  };
}

export interface CounterEquipmentDisplayHandles {
  root: THREE.Group;
  items: Record<string, THREE.Group>;
}

/**
 * Displays compact hand-sized versions of each OWNED brewing equipment rig
 * along the back edge of the main cedar tea counter — hidden until bought.
 */
export function createCounterEquipmentDisplaySystem(
  ceramicTex: THREE.CanvasTexture,
  walnutTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  disableExtraGlassPass = false,
  compactMode = false,
): CounterEquipmentDisplayHandles {
  const root = new THREE.Group();
  // Neat line along the rear rim of the counter, well clear of the active bamboo tray
  root.position.set(0, 0, -0.78);

  const coasterMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.56,
    metalness: 0.03,
  });
  const coasterGeo = new THREE.CylinderGeometry(0.16, 0.17, 0.016, 14);

  const items: Record<string, THREE.Group> = {};
  const orderedIds = [
    'chasen-whisk',
    'clay-teapot',
    'herbal-infuser',
    'strainer-kettle',
    'milk-frother',
    'cold-drip',
    'bamboo-kettle',
    'kyusu-pot',
    'siphon-brewer',
    'samovar-urn',
  ] as const;

  const span = 4.68; // fits comfortably inside counter width (-3.2..+3.2)
  orderedIds.forEach((eqId, idx) => {
    const slot = new THREE.Group();
    const xPos = -span / 2 + (idx / (orderedIds.length - 1)) * span;
    slot.position.set(xPos, 0, 0);
    slot.visible = false;

    const coaster = new THREE.Mesh(coasterGeo, coasterMat);
    coaster.position.y = 0.008;
    coaster.receiveShadow = true;
    slot.add(coaster);

    if (eqId === 'chasen-whisk') {
      const miniChasen = createChasenGroup(
        ceramicTex,
        walnutTex,
        shadowTex,
        compactMode,
      );
      miniChasen.root.position.set(0, 0.016, 0);
      miniChasen.root.scale.setScalar(0.32);
      slot.add(miniChasen.root);
    } else {
      const rig = createEquipmentRig(
        ceramicTex,
        walnutTex,
        shadowTex,
        disableExtraGlassPass,
        compactMode,
      );
      rig.root.position.set(0, 0.016, 0);
      rig.root.scale.setScalar(0.32);
      rig.frotherSet.visible = eqId === 'milk-frother';
      rig.clayTeapotSet.visible = eqId === 'clay-teapot';
      rig.strainerSet.visible = eqId === 'strainer-kettle';
      rig.herbalInfuserSet.visible = eqId === 'herbal-infuser';
      rig.coldDripSet.visible = eqId === 'cold-drip';
      rig.bambooKettleSet.visible = eqId === 'bamboo-kettle';
      rig.kyusuPotSet.visible = eqId === 'kyusu-pot';
      rig.siphonBrewerSet.visible = eqId === 'siphon-brewer';
      rig.samovarUrnSet.visible = eqId === 'samovar-urn';
      // Recenter active prop cleanly over its wooden coaster
      const activeGroup =
        eqId === 'milk-frother'
          ? rig.frotherSet
          : eqId === 'clay-teapot'
            ? rig.clayTeapotSet
            : eqId === 'strainer-kettle'
              ? rig.strainerSet
              : eqId === 'herbal-infuser'
                ? rig.herbalInfuserSet
                : eqId === 'cold-drip'
                  ? rig.coldDripSet
                  : eqId === 'bamboo-kettle'
                    ? rig.bambooKettleSet
                    : eqId === 'kyusu-pot'
                      ? rig.kyusuPotSet
                      : eqId === 'siphon-brewer'
                        ? rig.siphonBrewerSet
                        : rig.samovarUrnSet;
      activeGroup.position.x = 0;
      activeGroup.position.z = 0;
      slot.add(rig.root);
    }

    slot.traverse((obj) => {
      obj.frustumCulled = false;
    });
    items[eqId] = slot;
    root.add(slot);
  });

  return {root, items};
}



