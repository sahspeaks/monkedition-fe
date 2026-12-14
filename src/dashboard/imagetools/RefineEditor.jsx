// Fix a background cut-out by hand, full screen: Restore paints the original
// pixels back, Erase removes leftover background. Runs entirely in the
// browser: `base` is the full picture, `mask` the transparency being edited.
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "../ui";

const CHECKER = { background: "repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 20px 20px" };
const MAX_UNDO = 25;

const loadImage = (blob) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not open the image"));
    image.src = URL.createObjectURL(blob);
  });
const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

const RefineEditor = ({ original, result, onSave, onClose }) => {
  const [mode, setMode] = useState("restore");
  const [brush, setBrush] = useState(30);
  const [soft, setSoft] = useState(30);
  const [zoom, setZoom] = useState(100);
  const [ghost, setGhost] = useState(true);
  const [ready, setReady] = useState(false);
  const [steps, setSteps] = useState(0);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [cursor, setCursor] = useState(null);
  const [saving, setSaving] = useState(false);

  const scrollRef = useRef(null);
  const viewRef = useRef(null);
  const ghostRef = useRef(null);
  const rf = useRef({ base: null, mask: null, start: null, undo: [], on: false, last: null, pan: null, raf: 0 });
  const keys = useRef({ x: false, space: false });

  const render = useCallback(() => {
    const s = rf.current;
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(() => {
      const v = viewRef.current?.getContext("2d");
      if (!v || !s.base) return;
      v.globalCompositeOperation = "copy";
      v.drawImage(s.mask, 0, 0);
      v.globalCompositeOperation = "source-in";
      v.drawImage(s.base, 0, 0);
      v.globalCompositeOperation = "source-over";
    });
  }, []);

  const fit = useCallback(() => {
    const s = rf.current;
    if (!s.base || !scrollRef.current) return;
    const el = scrollRef.current;
    const k = Math.min((el.clientWidth - 40) / s.base.width, (el.clientHeight - 40) / s.base.height, 1) * (zoom / 100);
    setBox({ w: s.base.width * k, h: s.base.height * k });
  }, [zoom]);

  // build base (cut-out colour where it exists, original elsewhere) and the editable mask
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [orig, res] = await Promise.all([loadImage(original), loadImage(result)]);
      if (cancelled) return;
      const W = res.naturalWidth, H = res.naturalHeight;
      const oc = canvasOf(W, H).getContext("2d", { willReadFrequently: true });
      oc.drawImage(orig, 0, 0, W, H); // the original, scaled to the result's size
      const rc = canvasOf(W, H).getContext("2d", { willReadFrequently: true });
      rc.drawImage(res, 0, 0);
      const o = oc.getImageData(0, 0, W, H), r = rc.getImageData(0, 0, W, H);
      const base = new ImageData(W, H), m = new ImageData(W, H);
      for (let i = 0; i < o.data.length; i += 4) {
        const a = r.data[i + 3];
        const src = a > 0 ? r.data : o.data; // keep the cut-out's (possibly sharper) colour
        base.data[i] = src[i]; base.data[i + 1] = src[i + 1]; base.data[i + 2] = src[i + 2]; base.data[i + 3] = 255;
        m.data[i + 3] = a;
      }
      const s = rf.current;
      s.base = canvasOf(W, H);
      s.base.getContext("2d").putImageData(base, 0, 0);
      s.mask = canvasOf(W, H);
      s.mask.getContext("2d", { willReadFrequently: true }).putImageData(m, 0, 0);
      s.start = m;
      s.undo = [];
      for (const c of [viewRef.current, ghostRef.current]) { c.width = W; c.height = H; }
      ghostRef.current.getContext("2d").drawImage(s.base, 0, 0);
      setReady(true);
    })();
    document.body.style.overflow = "hidden";
    return () => { cancelled = true; document.body.style.overflow = ""; };
  }, [original, result]);

  useEffect(() => { if (ready) { fit(); render(); } }, [ready, fit, render]);
  useEffect(() => {
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [fit]);

  const doUndo = useCallback(() => {
    const s = rf.current;
    const data = s.undo.pop();
    if (data) { s.mask.getContext("2d").putImageData(data, 0, 0); render(); }
    setSteps(s.undo.length);
  }, [render]);

  useEffect(() => {
    const down = (e) => {
      if (e.key === "x" || e.key === "X") keys.current.x = true;
      if (e.code === "Space") { keys.current.space = true; e.preventDefault(); }
      if ((e.metaKey || e.ctrlKey) && e.key === "z") { e.preventDefault(); doUndo(); }
      if (e.key === "Escape") onClose();
    };
    const up = (e) => {
      if (e.key === "x" || e.key === "X") keys.current.x = false;
      if (e.code === "Space") keys.current.space = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [doUndo, onClose]);

  const brushMode = (e) => ((e?.altKey || keys.current.x) ? (mode === "restore" ? "erase" : "restore") : mode);
  const k = () => rf.current.base.width / (viewRef.current?.clientWidth || 1);
  const point = (e) => {
    const r = viewRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) * k(), y: (e.clientY - r.top) * k(), sx: e.clientX - r.left, sy: e.clientY - r.top };
  };
  const stroke = (a, b, m) => {
    const g = rf.current.mask.getContext("2d");
    const w = brush * k(), s = soft / 100;
    g.save();
    g.globalCompositeOperation = m === "erase" ? "destination-out" : "source-over";
    g.strokeStyle = "#000";
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = Math.max(1, w * (1 - s * 0.5));
    if (s > 0) { g.shadowColor = "#000"; g.shadowBlur = w * s * 0.5; }
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x + 0.01, b.y);
    g.stroke();
    g.restore();
    render();
  };

  const onDown = (e) => {
    const s = rf.current;
    viewRef.current.setPointerCapture(e.pointerId);
    if (keys.current.space) {
      s.pan = { x: e.clientX, y: e.clientY, l: scrollRef.current.scrollLeft, t: scrollRef.current.scrollTop };
      return;
    }
    s.undo.push(s.mask.getContext("2d").getImageData(0, 0, s.mask.width, s.mask.height));
    if (s.undo.length > MAX_UNDO) s.undo.shift();
    setSteps(s.undo.length);
    s.on = true;
    s.last = point(e);
    stroke(s.last, s.last, brushMode(e));
  };
  const onMove = (e) => {
    const s = rf.current;
    if (s.pan) {
      scrollRef.current.scrollLeft = s.pan.l - (e.clientX - s.pan.x);
      scrollRef.current.scrollTop = s.pan.t - (e.clientY - s.pan.y);
      return;
    }
    const p = point(e);
    setCursor({ x: p.sx, y: p.sy, mode: brushMode(e) });
    if (s.on) { stroke(s.last, p, brushMode(e)); s.last = p; }
  };
  const onUp = () => { rf.current.on = false; rf.current.pan = null; };

  const reset = () => {
    const s = rf.current;
    s.undo.push(s.mask.getContext("2d").getImageData(0, 0, s.mask.width, s.mask.height));
    s.mask.getContext("2d").putImageData(s.start, 0, 0);
    setSteps(s.undo.length);
    render();
  };

  const save = async () => {
    setSaving(true);
    const s = rf.current, out = canvasOf(s.base.width, s.base.height), g = out.getContext("2d");
    g.drawImage(s.mask, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.drawImage(s.base, 0, 0);
    const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
    setSaving(false);
    onSave(blob);
  };

  const seg = (value, label) => (
    <button
      type="button"
      onClick={() => setMode(value)}
      className={`px-3 py-1.5 rounded-md text-sm ${mode === value ? "bg-white shadow font-semibold text-gray-900" : "text-gray-500"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-neutral-800">
      <div className="flex flex-wrap items-center gap-3 px-4 py-2 bg-white border-b border-gray-200 text-sm text-gray-700">
        <div className="inline-flex bg-gray-200 rounded-lg p-0.5">
          {seg("restore", "Restore")}
          {seg("erase", "Erase")}
        </div>
        <label className="flex items-center gap-2">Brush <input type="range" min="2" max="200" value={brush} onChange={(e) => setBrush(Number(e.target.value))} /> <span className="w-7 tabular-nums">{brush}</span></label>
        <label className="flex items-center gap-2">Softness <input type="range" min="0" max="100" value={soft} onChange={(e) => setSoft(Number(e.target.value))} /></label>
        <label className="flex items-center gap-2">Zoom <input type="range" min="100" max="800" step="25" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /> <span className="w-12 tabular-nums">{zoom}%</span></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={ghost} onChange={(e) => setGhost(e.target.checked)} /> Show original faintly</label>
        <span className="text-xs text-gray-500 mr-auto"><span className="hidden 2xl:inline">X = switch brush · Space+drag = move · ⌘Z = undo</span></span>
        <Button onClick={doUndo} disabled={!steps}>Undo</Button>
        <Button onClick={reset} disabled={!ready}>Reset</Button>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={save} disabled={!ready || saving}>{saving ? "Saving…" : "Save"}</Button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-auto flex">
        <div className="relative m-auto flex-none touch-none" style={{ width: box.w, height: box.h, ...CHECKER }}>
          <canvas ref={ghostRef} className="absolute inset-0 w-full h-full" style={{ opacity: 0.25, display: ghost ? "" : "none" }} />
          <canvas
            ref={viewRef}
            className="absolute inset-0 w-full h-full"
            style={{ cursor: keys.current.space ? "grab" : "none" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerLeave={() => setCursor(null)}
          />
          {cursor && (
            <div
              className={`absolute rounded-full border-2 pointer-events-none -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_1px_rgba(0,0,0,.6)] ${cursor.mode === "erase" ? "border-red-400" : "border-green-400"}`}
              style={{ left: cursor.x, top: cursor.y, width: brush, height: brush }}
            />
          )}
          {!ready && <p className="absolute inset-0 flex items-center justify-center text-white text-sm">Loading…</p>}
        </div>
      </div>
    </div>
  );
};

export default RefineEditor;
