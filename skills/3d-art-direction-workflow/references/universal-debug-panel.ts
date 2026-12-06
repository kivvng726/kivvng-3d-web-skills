import GUI from 'lil-gui';

/**
 * Universal Visual Director `/?debug` Panel Template
 *
 * Layer A (Universal): Composition, Camera, Background Audition Upload,
 * 4-Point Lighting (Key/Fill/Hemisphere/Rim), Surface/AO Anti-Plastic,
 * Post-FX hooks, and 1-Click "Copy Config JSON" lock-in button.
 *
 * Layer B (Dynamic): Call `attachAdaptiveRigControls(gui, rigManifest)` to
 * generate DOF-specific sliders tailored to the current 3D subject.
 */
export interface UniversalVisualConfig {
  composition: {
    scale: number;
    positionX: number;
    positionY: number;
    positionZ: number;
    rotationX: number;
    rotationY: number;
    rotationZ: number;
    pointerParallaxX: number;
    pointerParallaxY: number;
    parallaxSmoothing: number;
  };
  camera: {
    positionX: number;
    positionY: number;
    positionZ: number;
    targetX: number;
    targetY: number;
    targetZ: number;
    fov: number;
  };
  stage: {
    background: string;
    backgroundIntensity: number;
    backgroundParallaxX: number;
    backgroundParallaxY: number;
    exposure: number;
    environmentIntensity: number;
    keyColor: string;
    keyIntensity: number;
    fillColor: string;
    fillIntensity: number;
    rimColor: string;
    rimIntensity: number;
    hemisphereSky: string;
    hemisphereGround: string;
    hemisphereIntensity: number;
  };
  surface: {
    aoEnabled: boolean;
    aoIntensity: number;
    aoRadius: number;
    aoBias: number;
    roughnessPrimary: number;
    roughnessMetal: number;
    bumpStrength: number;
    weathering: number;
  };
}

export function createUniversalDirectorPanel(
  config: UniversalVisualConfig,
  callbacks: {
    onUploadBackground: (objectUrl: string) => Promise<void> | void;
    onClearBackground: () => void;
    getFullSerializableConfig?: () => unknown;
  }
) {
  const gui = new GUI({ title: 'Visual Director // ?debug' });

  // 0. One-click JSON lock-in so tuned values go straight back to config.ts
  const actions = {
    copyConfigJson: async () => {
      const payload = callbacks.getFullSerializableConfig
        ? callbacks.getFullSerializableConfig()
        : config;
      const text = JSON.stringify(payload, null, 2);
      await navigator.clipboard.writeText(text);
      console.log('[Visual Director] Copied locked config JSON:\n', text);
    },
  };
  gui.add(actions, 'copyConfigJson').name('Copy Locked Config JSON');

  // 1. Composition & Camera
  const comp = gui.addFolder('01 · Composition & Camera');
  comp.add(config.composition, 'scale', 0.25, 3, 0.01).name('Scale');
  comp.add(config.composition, 'positionX', -1.5, 1.5, 0.005).name('Pos X');
  comp.add(config.composition, 'positionY', -1.5, 1.5, 0.005).name('Pos Y');
  comp.add(config.composition, 'positionZ', -1.5, 1.5, 0.005).name('Pos Z');
  comp.add(config.composition, 'rotationX', -180, 180, 0.5).name('Rot X');
  comp.add(config.composition, 'rotationY', -180, 180, 0.5).name('Rot Y');
  comp.add(config.composition, 'rotationZ', -180, 180, 0.5).name('Rot Z');
  comp.add(config.camera, 'positionX', -4, 4, 0.01).name('Cam X');
  comp.add(config.camera, 'positionY', -4, 4, 0.01).name('Cam Y');
  comp.add(config.camera, 'positionZ', -4, 4, 0.01).name('Cam Z');
  comp.add(config.camera, 'fov', 24, 85, 0.5).name('Cam FOV');
  comp.add(config.composition, 'pointerParallaxX', 0, 0.2, 0.001).name('Parallax X');
  comp.add(config.composition, 'pointerParallaxY', 0, 0.2, 0.001).name('Parallax Y');

  // 2. Stage, Background Audition & 4-Point Lighting
  const stage = gui.addFolder('02 · Background & 4-Point Lighting');
  stage.addColor(config.stage, 'background').name('BG Color');
  stage.add(config.stage, 'backgroundIntensity', 0, 2, 0.01).name('BG Brightness');
  stage.add(config.stage, 'backgroundParallaxX', 0, 24, 0.2).name('BG Parallax X');
  stage.add(config.stage, 'backgroundParallaxY', 0, 24, 0.2).name('BG Parallax Y');

  // Live background image audition uploader
  const bgInput = document.createElement('input');
  bgInput.type = 'file';
  bgInput.accept = 'image/png,image/jpeg,image/webp,image/avif';
  bgInput.hidden = true;
  document.body.append(bgInput);
  let activeUrl: string | null = null;
  bgInput.addEventListener('change', async () => {
    const file = bgInput.files?.[0];
    if (!file) return;
    if (activeUrl) URL.revokeObjectURL(activeUrl);
    activeUrl = URL.createObjectURL(file);
    await callbacks.onUploadBackground(activeUrl);
  });
  stage.add({ upload: () => bgInput.click() }, 'upload').name('Upload BG Image');
  stage.add({ clear: () => callbacks.onClearBackground() }, 'clear').name('Clear BG Image');

  stage.add(config.stage, 'exposure', 0.2, 2.2, 0.01).name('Exposure');
  stage.addColor(config.stage, 'keyColor').name('Key Color');
  stage.add(config.stage, 'keyIntensity', 0, 8, 0.05).name('Key Intensity');
  stage.addColor(config.stage, 'fillColor').name('Fill Color');
  stage.add(config.stage, 'fillIntensity', 0, 8, 0.05).name('Fill Intensity');
  stage.addColor(config.stage, 'rimColor').name('Rim Color');
  stage.add(config.stage, 'rimIntensity', 0, 10, 0.05).name('Rim Intensity');
  stage.addColor(config.stage, 'hemisphereSky').name('Hemi Sky');
  stage.addColor(config.stage, 'hemisphereGround').name('Hemi Ground');
  stage.add(config.stage, 'hemisphereIntensity', 0, 3, 0.02).name('Hemi Intensity');

  // 3. Surface & Anti-Plastic Material
  const surface = gui.addFolder('03 · Surface & Anti-Plastic');
  surface.add(config.surface, 'aoEnabled').name('SSAO Enabled');
  surface.add(config.surface, 'aoIntensity', 0, 5, 0.05).name('AO Intensity');
  surface.add(config.surface, 'aoRadius', 0.005, 0.3, 0.002).name('AO Radius');
  surface.add(config.surface, 'roughnessPrimary', 0.05, 1, 0.01).name('Primary Roughness');
  surface.add(config.surface, 'roughnessMetal', 0.05, 1, 0.01).name('Metal Roughness');
  surface.add(config.surface, 'bumpStrength', 0, 0.06, 0.001).name('Bump Strength');
  surface.add(config.surface, 'weathering', 0, 1, 0.01).name('Weathering');

  return gui;
}
