import GUI, { type Controller } from "lil-gui";

/**
 * Generic `/?debug` tuning panel.
 *
 * - `bindConfig(gui, config, ranges)` walks any plain config object and adds a
 *   control for every number / boolean / hex color / option it finds.
 * - `attachRigControls(gui, manifest, onPulse)` adds one folder per rig entry.
 * - Values persist to localStorage per page, and "Copy Config JSON" exports the
 *   whole object so the agent can write it back into config.ts.
 *
 * Works with vanilla Three.js, React Three Fiber (mutate a ref'd config object),
 * or any other renderer that reads config every frame.
 */

export type Range = [min: number, max: number, step?: number];
/** Map of dotted paths to ranges, options or labels: { 'camera.fov': [20, 90, 0.5] } */
export interface PanelSchema {
  ranges?: Record<string, Range>;
  options?: Record<string, string[] | Record<string, string | number>>;
  labels?: Record<string, string>;
  hidden?: string[];
}

export const isDebug = () => new URLSearchParams(location.search).has("debug");

export function createDebugPanel<T extends object>(
  config: T,
  opts: {
    title?: string;
    schema?: PanelSchema;
    storageKey?: string;
    onChange?: (path: string, value: unknown) => void;
    images?: Record<
      string,
      { label: string; onImage: (url: string | null) => void }
    >;
  } = {},
) {
  const gui = new GUI({ title: opts.title ?? "Debug" });
  const key = opts.storageKey ?? `debug:${location.pathname}`;
  const defaults = structuredClone(config);

  try {
    const saved = localStorage.getItem(key);
    if (saved) deepAssign(config, JSON.parse(saved));
  } catch {
    /* storage blocked or corrupt: keep defaults */
  }

  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(config));
    } catch {
      /* ignore */
    }
  };

  const actions = {
    copy: async () => {
      const text = JSON.stringify(config, null, 2);
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        /* clipboard blocked */
      }
      console.log("[debug] config JSON\n" + text);
    },
    reset: () => {
      deepAssign(config, structuredClone(defaults));
      try {
        localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
      gui.controllersRecursive().forEach((c) => c.updateDisplay());
    },
  };
  gui.add(actions, "copy").name("Copy Config JSON");
  gui.add(actions, "reset").name("Reset to defaults");

  bindConfig(gui, config, opts.schema ?? {}, "", (path, value) => {
    save();
    opts.onChange?.(path, value);
  });

  for (const [id, img] of Object.entries(opts.images ?? {}))
    addImageUpload(gui, img.label || id, img.onImage);
  return gui;
}

export function bindConfig(
  gui: GUI,
  obj: Record<string, any>,
  schema: PanelSchema,
  prefix: string,
  onChange: (path: string, value: unknown) => void,
) {
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (schema.hidden?.includes(path)) continue;
    const label = schema.labels?.[path] ?? k;
    let c: Controller | undefined;

    if (v && typeof v === "object" && !Array.isArray(v)) {
      bindConfig(gui.addFolder(label), v, schema, path, onChange);
      continue;
    }
    if (schema.options?.[path])
      c = gui.add(obj, k, schema.options[path] as any);
    else if (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v))
      c = gui.addColor(obj, k);
    else if (typeof v === "boolean") c = gui.add(obj, k);
    else if (typeof v === "number") {
      const [min, max, step] = schema.ranges?.[path] ?? guessRange(k, v);
      c = gui.add(obj, k, min, max, step);
    }
    c?.name(label).onChange((value: unknown) => onChange(path, value));
  }
}

/** Reasonable default ranges from the key name and current value. Override via schema.ranges. */
function guessRange(key: string, v: number): Range {
  const k = key.toLowerCase();
  if (k.includes("fov")) return [15, 100, 0.5];
  if (k.includes("deg") || k.startsWith("rotation")) return [-180, 180, 0.5];
  if (k.includes("stiffness")) return [5, 500, 1];
  if (k.includes("damping")) return [0.5, 60, 0.5];
  if (
    k.includes("opacity") ||
    k.includes("roughness") ||
    k.includes("metalness")
  )
    return [0, 1, 0.01];
  if (k.includes("intensity")) return [0, Math.max(10, v * 2), 0.01];
  if (k.includes("duration") || k.endsWith("ms"))
    return [0, Math.max(2, v * 3), v >= 50 ? 10 : 0.01];
  const span = Math.max(1, Math.abs(v) * 3);
  return [
    Math.min(0, -span),
    span,
    Math.abs(v) < 0.1 && v !== 0 ? 0.0001 : 0.001,
  ];
}

export function addImageUpload(
  gui: GUI,
  label: string,
  onImage: (url: string | null) => void,
) {
  const input = Object.assign(document.createElement("input"), {
    type: "file",
    accept: "image/*,video/*",
    hidden: true,
  });
  document.body.append(input);
  let url: string | null = null;
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(file);
    onImage(url);
    input.value = "";
  });
  const folder = gui.addFolder(label);
  folder.add({ upload: () => input.click() }, "upload").name("Upload…");
  folder
    .add(
      {
        clear: () => {
          if (url) URL.revokeObjectURL(url);
          url = null;
          onImage(null);
        },
      },
      "clear",
    )
    .name("Clear");
  return folder;
}

/** One folder per RigManifest entry; `onPulse(id)` should kick that part's spring. */
export function attachRigControls(
  gui: GUI,
  manifest: Array<{ id: string; dof: string; params: Record<string, any> }>,
  onPulse?: (id: string) => void,
) {
  const root = gui.addFolder("Rig feel");
  for (const entry of manifest) {
    const f = root.addFolder(`${entry.id} · ${entry.dof}`);
    bindConfig(f, entry.params, {}, `rig.${entry.id}`, () => {});
    if (onPulse)
      f.add({ pulse: () => onPulse(entry.id) }, "pulse").name("Pulse test");
  }
  return root;
}

function deepAssign(target: any, source: any) {
  for (const [k, v] of Object.entries(source ?? {})) {
    if (!(k in target)) continue; // ignore stale keys from older configs
    if (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      typeof target[k] === "object"
    )
      deepAssign(target[k], v);
    else if (typeof v === typeof target[k]) target[k] = v;
  }
}

/* Usage
import { config } from './config';
import { cctv } from './rig/manifest';
if (isDebug()) {
  const gui = createDebugPanel(config, {
    title: 'Art Director · ?debug',
    schema: { ranges: { 'camera.fov': [20, 90, 0.5] }, labels: { 'stage.rimIntensity': 'Rim light' } },
    images: { bg: { label: 'Background image', onImage: (url) => stage.setBackgroundImage(url) } },
  });
  attachRigControls(gui, cctv, (id) => rig.pulse(id));
}
*/
