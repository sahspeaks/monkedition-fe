// Image tools: upscale, remove backgrounds (with a Restore/Erase brush to fix
// the cut-out) and erase objects. The work runs in the monkedition-media
// services (upscale, bg-remove, erase); this page is their UI.
import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus, Wand2 } from "lucide-react";
import { Button, Card, Field, Notice, Page, Select } from "../ui";
import { errorText } from "../api";
import { downloadBlob } from "../mockups/api";
import { imageToolsApi, outputName } from "../imagetools/api";
import CompareSlider from "../imagetools/CompareSlider";
import EraseEditor from "../imagetools/EraseEditor";
import RefineEditor from "../imagetools/RefineEditor";

const TOOLS = [
  { id: "upscale", label: "Upscale" },
  { id: "remove-bg", label: "Remove background" },
  { id: "both", label: "Remove background + upscale" },
  { id: "erase", label: "Erase object" },
];
const BUSY_TEXT = { upscale: "Upscaling…", "remove-bg": "Removing background…", both: "Removing background, then upscaling…" };

let nextId = 1;

const ImageTools = () => {
  const [tool, setTool] = useState("upscale");
  const [opts, setOpts] = useState({ mode: "detail", denoise: 0, scale: 4, model: "best", bg: "transparent", format: "" });
  const [items, setItems] = useState([]); // { id, file, before, tool, state, note, blob, url, name, size, transparent }
  const [eraseFile, setEraseFile] = useState(null);
  const [refining, setRefining] = useState(null); // item id
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const chain = useRef(Promise.resolve());
  const urls = useRef(new Set());

  const set = (key) => (e) => setOpts((o) => ({ ...o, [key]: e.target.type === "range" || key === "scale" ? Number(e.target.value) : e.target.value }));
  const objectUrl = (blob) => {
    const url = URL.createObjectURL(blob);
    urls.current.add(url);
    return url;
  };
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const update = (id, patch) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const run = async (item) => {
    const o = item.opts;
    update(item.id, { state: "busy", note: BUSY_TEXT[item.tool] });
    const t0 = performance.now();
    try {
      const up = { scale: o.scale, mode: o.mode, denoise: o.denoise, format: o.format };
      const bg = { model: o.model, bg: o.bg, format: o.format };
      const { blob, size } =
        item.tool === "upscale" ? await imageToolsApi.upscale(item.file, up)
          : item.tool === "remove-bg" ? await imageToolsApi.removeBg(item.file, bg)
            : await imageToolsApi.removeBgUpscale(item.file, { ...up, ...bg });
      const suffix = { upscale: `@${o.scale}x`, "remove-bg": "-nobg", both: `-nobg@${o.scale}x` }[item.tool];
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      update(item.id, {
        state: "done", blob, url: objectUrl(blob), name: outputName(item.file.name, suffix, blob),
        note: `${size} · ${(blob.size / 1048576).toFixed(1)} MB · ${secs}s`,
        transparent: item.tool !== "upscale" && o.bg === "transparent",
      });
    } catch (err) {
      update(item.id, { state: "error", note: errorText(err) });
    }
  };

  const add = (fileList) => {
    const files = [...fileList].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    if (tool === "erase") { setEraseFile(files[0]); return; }
    const added = files.map((file) => ({
      id: nextId++, file, before: objectUrl(file), tool, opts: { ...opts }, state: "waiting", note: "Waiting…",
    }));
    const newestFirst = [...added].reverse();
    setItems((list) => [...newestFirst, ...list]);
    added.forEach((item) => { chain.current = chain.current.then(() => run(item)); });
  };

  const refineItem = items.find((it) => it.id === refining);
  const showUpscale = tool === "upscale" || tool === "both";
  const showBg = tool === "remove-bg" || tool === "both";

  return (
    <Page title="Image tools" subtitle="Upscale images, remove backgrounds and erase objects. Runs on the monkedition-media services.">
      <div className="inline-flex flex-wrap bg-gray-100 rounded-lg p-1 mb-4">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTool(t.id)}
            className={`px-3 py-1.5 rounded-md text-sm ${tool === t.id ? "bg-white shadow font-semibold text-gray-900" : "text-gray-500 hover:text-gray-800"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tool !== "erase" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
          {showBg && (
            <>
              <Field label="Cut-out quality">
                <Select value={opts.model} onChange={set("model")}>
                  <option value="best">Best (about 30–40s per image)</option>
                  <option value="fast">Fast (a few seconds, can miss parts)</option>
                  <option value="art">Illustration / cartoon</option>
                </Select>
              </Field>
              <Field label="New background" hint={opts.bg === "transparent" ? "Transparent results can be fixed by hand with Restore / erase." : undefined}>
                <Select value={opts.bg} onChange={set("bg")}>
                  <option value="transparent">Transparent</option>
                  <option value="white">White</option>
                  <option value="black">Black</option>
                </Select>
              </Field>
            </>
          )}
          {showUpscale && (
            <>
              <Field label="Image type">
                <Select value={opts.mode} onChange={set("mode")}>
                  <option value="detail">Keep detail (best for most images)</option>
                  <option value="smooth">Smooth (blurry or noisy photos)</option>
                  <option value="art">Flat design / logo / line art</option>
                </Select>
              </Field>
              <Field label="Upscale">
                <Select value={opts.scale} onChange={set("scale")}>
                  <option value={2}>2×</option>
                  <option value={3}>3×</option>
                  <option value={4}>4×</option>
                </Select>
              </Field>
              {opts.mode === "detail" && (
                <Field label={`Noise clean-up: ${opts.denoise}`} hint="0 keeps all texture. Raise it for JPEG blocks or grain.">
                  <input type="range" min="0" max="1" step="0.1" value={opts.denoise} onChange={set("denoise")} className="mt-3 w-full" />
                </Field>
              )}
            </>
          )}
          <Field label="Save as">
            <Select value={opts.format} onChange={set("format")}>
              <option value="">Same as original</option>
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
              <option value="webp">WebP</option>
            </Select>
          </Field>
        </div>
      )}

      {tool === "erase" && eraseFile ? (
        <Card>
          <EraseEditor key={eraseFile.name + eraseFile.lastModified} file={eraseFile} onClose={() => setEraseFile(null)} />
        </Card>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}
          className={`w-full rounded-xl border-2 border-dashed p-10 text-center transition-colors ${dragging ? "border-gray-900 bg-gray-50" : "border-gray-300 bg-white hover:bg-gray-50"}`}
        >
          {tool === "erase" ? <Wand2 className="mx-auto h-8 w-8 text-gray-400" /> : <ImagePlus className="mx-auto h-8 w-8 text-gray-400" />}
          <span className="block mt-2 font-medium text-gray-800">
            {tool === "erase" ? "Drop one image to start erasing" : "Drop images here"}
          </span>
          <span className="block text-sm text-gray-500">or click to choose · JPG, PNG, WebP</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={tool !== "erase"}
        hidden
        onChange={(e) => { add(e.target.files); e.target.value = ""; }}
      />

      {tool !== "erase" && (
        <div className="grid gap-4 mt-6">
          {items.map((it) => (
            <Card
              key={it.id}
              title={it.file.name}
              actions={it.state === "done" && (
                <div className="flex gap-2">
                  {it.transparent && <Button onClick={() => setRefining(it.id)}>Restore / erase</Button>}
                  <Button variant="primary" onClick={() => downloadBlob(it.blob, it.name)}>
                    <Download className="inline h-4 w-4 mr-1" />Download
                  </Button>
                </div>
              )}
            >
              {it.state === "error" ? <Notice>{it.note}</Notice> : (
                <p className="text-sm text-gray-500 mb-3">
                  {it.state === "busy" && <span className="inline-block h-3 w-3 mr-2 rounded-full border-2 border-gray-300 border-t-gray-900 animate-spin align-[-1px]" />}
                  {it.note}
                </p>
              )}
              {it.state === "done" && <CompareSlider before={it.before} after={it.url} />}
            </Card>
          ))}
        </div>
      )}

      {refineItem && (
        <RefineEditor
          original={refineItem.file}
          result={refineItem.blob}
          onClose={() => setRefining(null)}
          onSave={(blob) => {
            update(refineItem.id, { blob, url: objectUrl(blob), name: outputName(refineItem.name, "", blob), note: "Fixed by hand" });
            setRefining(null);
          }}
        />
      )}
    </Page>
  );
};

export default ImageTools;
