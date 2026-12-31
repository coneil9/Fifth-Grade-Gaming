"use client";

import { useEffect, useRef, useState } from "react";

type Device = {
  name: string;
  width: number;
  height: number;
  radius: number;
  notch: boolean;
};

const DEVICES: Device[] = [
  { name: "iPhone 15 Pro", width: 393, height: 852, radius: 55, notch: true },
  { name: "iPhone SE", width: 375, height: 667, radius: 40, notch: false },
  { name: "iPad Mini", width: 744, height: 1133, radius: 28, notch: false },
];

export default function MobilePreview() {
  const [pathname, setPathname] = useState<string>("");
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [device, setDevice] = useState(0);
  const [url, setUrl] = useState("/join");
  const [inputUrl, setInputUrl] = useState("/join");
  const [reloadKey, setReloadKey] = useState(0);
  const [landscape, setLandscape] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Hide entirely on student-facing routes so we don't appear on a real phone.
  const hidden = pathname.startsWith("/join");

  // Restore open state across navigations (and capture current path)
  useEffect(() => {
    setMounted(true);
    setPathname(window.location.pathname);
    try {
      setOpen(sessionStorage.getItem("preview.open") === "1");
      const d = sessionStorage.getItem("preview.device");
      if (d) setDevice(Number(d));
      const u = sessionStorage.getItem("preview.url");
      if (u) {
        setUrl(u);
        setInputUrl(u);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem("preview.open", open ? "1" : "0");
      sessionStorage.setItem("preview.device", String(device));
      sessionStorage.setItem("preview.url", url);
    } catch {}
  }, [open, device, url]);

  if (!mounted || hidden) return null;

  const d = DEVICES[device];
  const w = landscape ? d.height : d.width;
  const h = landscape ? d.width : d.height;

  // Scale so the preview fits comfortably in a side panel ~380px wide.
  const panelMaxWidth = 360;
  const panelMaxHeight = typeof window !== "undefined" ? window.innerHeight - 260 : 600;
  const scale = Math.min(panelMaxWidth / w, panelMaxHeight / h, 1);

  const applyUrl = () => {
    const normalized = inputUrl.trim().startsWith("/")
      ? inputUrl.trim()
      : "/" + inputUrl.trim();
    setUrl(normalized);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-[60] bg-[#2a1a1f] text-[#fdf3e7] rounded-full shadow-2xl px-4 py-3 font-semibold text-sm hover:bg-black flex items-center gap-2 no-print"
        title="Preview what students see on their phone"
      >
        📱 Preview
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60] no-print">
      <div className="bg-[#2a1a1f] text-[#fdf3e7] rounded-2xl shadow-2xl border-2 border-[#c8264f] overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <p className="font-hand text-sm text-[#fde0e8]">Mobile Preview</p>
            <p className="font-serif font-bold text-base leading-tight">{d.name}</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="text-xl opacity-70 hover:opacity-100 ml-3"
            aria-label="Close preview"
          >
            ✕
          </button>
        </div>

        <div className="p-3 space-y-2 border-b border-white/10 text-xs">
          <div className="flex gap-1">
            {DEVICES.map((dv, i) => (
              <button
                key={dv.name}
                onClick={() => setDevice(i)}
                className={`flex-1 px-2 py-1.5 rounded-full text-xs font-semibold ${
                  device === i
                    ? "bg-[#c8264f] text-[#fdf3e7]"
                    : "bg-white/10 text-[#fde0e8] hover:bg-white/20"
                }`}
              >
                {dv.name.replace("iPhone ", "").replace("iPad ", "")}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <input
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyUrl()}
              placeholder="/join"
              className="flex-1 px-2 py-1 rounded bg-white/10 text-[#fdf3e7] placeholder-white/40 text-xs border border-white/10 focus:outline-none focus:border-[#c8264f]"
            />
            <button
              onClick={applyUrl}
              className="px-3 rounded bg-[#c8264f] text-[#fdf3e7] font-semibold text-xs hover:bg-[#b01f44]"
            >
              Go
            </button>
          </div>
          <div className="flex gap-1">
            {[
              ["/", "Home"],
              ["/join", "Join"],
            ].map(([path, label]) => (
              <button
                key={path}
                onClick={() => {
                  setInputUrl(path);
                  setUrl(path);
                }}
                className="px-2 py-1 rounded bg-white/10 text-[#fde0e8] hover:bg-white/20 text-xs"
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => setLandscape((v) => !v)}
              className="px-2 py-1 rounded bg-white/10 text-[#fde0e8] hover:bg-white/20 text-xs"
            >
              ↻ Rotate
            </button>
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              className="px-2 py-1 rounded bg-white/10 text-[#fde0e8] hover:bg-white/20 text-xs"
            >
              ⟳ Reload
            </button>
          </div>
        </div>

        <div
          className="flex items-center justify-center p-4 overflow-hidden"
          style={{ background: "#1a0d10" }}
        >
          <div
            style={{
              width: w * scale,
              height: h * scale,
              transform: `scale(1)`,
              transformOrigin: "center",
            }}
          >
            {/* Phone bezel */}
            <div
              className="relative bg-black shadow-2xl"
              style={{
                width: w * scale,
                height: h * scale,
                borderRadius: d.radius * scale,
                padding: 8 * scale,
              }}
            >
              {/* Notch (iPhone 15 Pro only, portrait) */}
              {d.notch && !landscape && (
                <div
                  className="absolute left-1/2 -translate-x-1/2 bg-black z-10 rounded-b-2xl"
                  style={{
                    top: 8 * scale,
                    width: 110 * scale,
                    height: 28 * scale,
                  }}
                />
              )}
              <iframe
                ref={iframeRef}
                key={`${url}-${reloadKey}-${device}-${landscape ? 1 : 0}`}
                src={url}
                title="Mobile preview"
                className="w-full h-full bg-white"
                style={{
                  borderRadius: (d.radius - 8) * scale,
                  width: w - 16,
                  height: h - 16,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                  border: "none",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
