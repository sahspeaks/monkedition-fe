// Object eraser: paint over what should go, press Erase, repeat. The erase
// service (LaMa) fills the painted area to match its surroundings.
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Notice } from "../ui";
import { errorText } from "../api";
import { downloadBlob } from "../mockups/api";
import { imageToolsApi, outputName } from "./api";

const CHECKER = { background: "repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0 / 20px 20px" };
const MAX_UNDO = 30;

const EraseEditor = ({ file, onClose }) => {
  const [current, setCurrent] = useState({ blob: file, name: file.name }); // the image being edited
  const [history, setHistory] = useState([]); // earlier versions, for "Undo erase"
  const [brush, setBrush] = useState(40);
  const [strokes, setStrokes] = useState(0); // how many brush undo steps exist
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("Paint over what you want to remove, then press Erase. Repeat as needed.");
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [cursor, setCursor] = useState(null);

  const wrapRef = useRef(null);
  const imgRef = useRef(null);
  const maskRef = useRef(null);
  const undo = useRef([]);
  const draw = useRef({ on: false, last: null });
  const size = useRef({ w: 1, h: 1 });

  const fit = useCallback(() => {
    const { w, h } = size.current;
    const maxW = Math.max(200, (wrapRef.current?.clientWidth || 800) - 2);
    const maxH = Math.max(300, window.innerHeight - 260);
    const k = Math.min(maxW / w, maxH / h, 1);
    setBox({ w: Math.round(w * k), h: Math.round(h * k) });
  }, []);

  // draw the current image whenever it changes
  useEffect(() => {
    let cancelled = false;
    createImageBitmap(current.blob).then((bitmap) => {
      if (cancelled) return;
      size.current = { w: bitmap.width, h: bitmap.height };
      for (const canvas of [imgRef.current, maskRef.current]) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
      }
      imgRef.current.getContext("2d").drawImage(bitmap, 0, 0);
      undo.current = [];
      setStrokes(0);
      fit();
    }).catch(() => setError("This file can't be shown. Use a JPG, PNG or WebP image."));
    return () => { cancelled = true; };
  }, [current, fit]);

  useEffect(() => {
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [fit]);

  const scale = () => size.current.w / (maskRef.current?.clientWidth || 1);
  const point = (e) => {
    const r = maskRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) * scale(), y: (e.clientY - r.top) * scale(), sx: e.clientX - r.left, sy: e.clientY - r.top };
  };
  const line = (a, b) => {
    const g = maskRef.current.getContext("2d");
    g.strokeStyle = "rgb(255,40,40)";
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = brush * scale();
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x + 0.01, b.y);
    g.stroke();
  };

  const onDown = (e) => {
    if (busy) return;
    const canvas = maskRef.current;
    canvas.setPointerCapture(e.pointerId);
    undo.current.push(canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height));
    if (undo.current.length > MAX_UNDO) undo.current.shift();
    setStrokes(undo.current.length);
    draw.current = { on: true, last: point(e) };
    line(draw.current.last, draw.current.last);
  };
  const onMove = (e) => {
    const p = point(e);
    setCursor({ x: p.sx, y: p.sy });
    if (draw.current.on) {
      line(draw.current.last, p);
      draw.current.last = p;
    }
  };
  const onUp = () => { draw.current.on = false; };

  const undoBrush = () => {
    const data = undo.current.pop();
    if (data) maskRef.current.getContext("2d").putImageData(data, 0, 0);
    setStrokes(undo.current.length);
  };
  const clearBrush = () => {
    const c = maskRef.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
    undo.current = [];
    setStrokes(0);
  };

  const erase = async () => {
    setBusy(true);
    setError("");
    setNote("Erasing…");
    try {
      const mask = await new Promise((resolve) => maskRef.current.toBlob(resolve, "image/png"));
      const { blob } = await imageToolsApi.erase(current.blob, mask, current.name);
      setHistory((h) => [...h, current].slice(-20));
      setCurrent({ blob, name: outputName(file.name, "-erased", blob) });
      setNote("Done. Paint more to keep erasing, or download.");
    } catch (err) {
      setError(errorText(err));
      setNote("");
    } finally {
      setBusy(false);
    }
  };
  const undoErase = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    setCurrent(previous);
  };

  return (
    <div ref={wrapRef}>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <label className="flex items-center gap-2 text-sm text-gray-700 mr-auto">
          Brush
          <input type="range" min="5" max="200" value={brush} onChange={(e) => setBrush(Number(e.target.value))} />
          <span className="w-8 tabular-nums">{brush}</span>
        </label>
        <Button onClick={undoBrush} disabled={!strokes || busy}>Undo brush</Button>
        <Button onClick={clearBrush} disabled={!strokes || busy}>Clear brush</Button>
        <Button onClick={undoErase} disabled={!history.length || busy}>Undo erase</Button>
        <Button variant="primary" onClick={erase} disabled={!strokes || busy}>{busy ? "Erasing…" : "Erase"}</Button>
        <Button variant="accent" onClick={() => downloadBlob(current.blob, current.name)} disabled={busy}>Download</Button>
        <Button onClick={onClose}>Close</Button>
      </div>
      <Notice>{error}</Notice>
      {note && <p className="text-sm text-gray-500 mb-3">{note}</p>}
      <div className="relative mx-auto touch-none" style={{ width: box.w, height: box.h, ...CHECKER }}>
        <canvas ref={imgRef} className="absolute inset-0 w-full h-full" />
        <canvas
          ref={maskRef}
          className="absolute inset-0 w-full h-full cursor-none"
          style={{ opacity: 0.55 }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => setCursor(null)}
        />
        {cursor && (
          <div
            className="absolute rounded-full border-2 border-white pointer-events-none -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_1px_rgba(0,0,0,.5)]"
            style={{ left: cursor.x, top: cursor.y, width: brush, height: brush }}
          />
        )}
      </div>
    </div>
  );
};

export default EraseEditor;
