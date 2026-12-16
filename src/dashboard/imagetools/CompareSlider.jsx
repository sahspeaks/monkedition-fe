// Before/after view: drag across the image to compare the two.
import { useState } from "react";

const CHECKER = { background: "repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0 / 20px 20px" };

const CompareSlider = ({ before, after }) => {
  const [split, setSplit] = useState(50);
  return (
    <div className="relative overflow-hidden rounded-lg select-none" style={CHECKER}>
      <img src={after} alt="After" className="block w-full h-auto max-h-[70vh] object-contain" />
      <img
        src={before}
        alt="Before"
        className="absolute inset-0 w-full h-full object-contain"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      />
      <div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,.3)] pointer-events-none" style={{ left: `${split}%` }} />
      <span className="absolute top-2 left-2 text-xs bg-black/60 text-white px-2 py-0.5 rounded-full">Before</span>
      <span className="absolute top-2 right-2 text-xs bg-black/60 text-white px-2 py-0.5 rounded-full">After</span>
      <input
        type="range"
        min="0"
        max="100"
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        aria-label="Compare before and after"
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
};

export default CompareSlider;
