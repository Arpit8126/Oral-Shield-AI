import React, { useEffect, useState } from "react";
import { CheckCircle2, X, MapPin, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const ANATOMICAL_SITES = [
  {
    id: 1,
    site: "Gingiva (Gums)",
    side: "left",
    labelPos: { x: 14, y: 18 },
    target: { x: 43, y: 17.5 },
    hotspots: [
      { x: 43, y: 17.5, rx: 12, ry: 3.5 },
      { x: 50, y: 80.5, rx: 14, ry: 3.5 }
    ]
  },
  {
    id: 2,
    site: "Hard Palate",
    side: "left",
    labelPos: { x: 14, y: 31 },
    target: { x: 47, y: 30 },
    hotspots: [{ x: 50, y: 29, rx: 13, ry: 6 }]
  },
  {
    id: 3,
    site: "Buccal Mucosa (Cheek)",
    side: "left",
    labelPos: { x: 13, y: 50 },
    target: { x: 30.5, y: 50 },
    hotspots: [
      { x: 30.5, y: 50, rx: 4.5, ry: 11 },
      { x: 69.5, y: 50, rx: 4.5, ry: 11 }
    ]
  },
  {
    id: 4,
    site: "Tongue – Dorsum",
    side: "left",
    labelPos: { x: 14, y: 67 },
    target: { x: 48, y: 61 },
    hotspots: [{ x: 50, y: 60.5, rx: 9, ry: 7 }]
  },
  {
    id: 5,
    site: "Floor of Mouth",
    side: "left",
    labelPos: { x: 14, y: 82 },
    target: { x: 47.5, y: 74.5 },
    hotspots: [{ x: 50, y: 74.5, rx: 10, ry: 4 }]
  },
  {
    id: 6,
    site: "Lip (Vermilion Border)",
    side: "right",
    labelPos: { x: 86, y: 12 },
    target: { x: 54, y: 11.5 },
    hotspots: [
      { x: 50, y: 11.5, rx: 16, ry: 3.8 },
      { x: 50, y: 88.5, rx: 16, ry: 4.2 }
    ]
  },
  {
    id: 7,
    site: "Soft Palate",
    side: "right",
    labelPos: { x: 86, y: 31 },
    target: { x: 56, y: 39.5 },
    hotspots: [{ x: 50, y: 40, rx: 12, ry: 6 }]
  },
  {
    id: 8,
    site: "Retromolar Trigone",
    side: "right",
    labelPos: { x: 86, y: 52 },
    target: { x: 66.5, y: 57.5 },
    hotspots: [
      { x: 66.5, y: 57.5, rx: 4, ry: 4.5 },
      { x: 33.5, y: 57.5, rx: 4, ry: 4.5 }
    ]
  },
  {
    id: 9,
    site: "Tongue – Lateral Border",
    side: "right",
    labelPos: { x: 86, y: 67 },
    target: { x: 60.5, y: 63.5 },
    hotspots: [
      { x: 60.5, y: 63.5, rx: 4, ry: 6.5 },
      { x: 39.5, y: 63.5, rx: 4, ry: 6.5 }
    ]
  }
];

export default function OralCavityDiagram({ selectedSite, onSelectSite, onClose }) {
  const [hoveredSite, setHoveredSite] = useState(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const activeHighlight = hoveredSite || selectedSite;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A1015]/75 backdrop-blur-sm flex items-center justify-center p-0 sm:p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Oral Cavity Anatomical Diagram"
    >
      <div className="bg-white dark:bg-[#191E23] dark:border dark:border-[#2A323B] rounded-none sm:rounded-[14px] shadow-card w-full sm:max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[96vh] overflow-hidden flex flex-col">
        {/* Compact Modal Header */}
        <div className="px-3.5 sm:px-5 py-2.5 bg-[#005CA2] dark:bg-gradient-to-r dark:from-[#0B2540] dark:to-[#103863] text-white flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-7 w-7 rounded-[7px] bg-white/15 flex items-center justify-center shrink-0">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0 flex flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wide truncate">
                Oral Cavity Diagram
              </h3>
              <span className="text-[11px] text-white/80 hidden sm:inline truncate">
                Click any region or label to select lesion site
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition shrink-0"
            aria-label="Close diagram"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Compact Toolbar */}
        <div className="px-3.5 sm:px-5 py-1.5 bg-[#F8FAFC] dark:bg-[#121820] border-b border-[#E2E8F0] dark:border-[#2A323B] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#9CA0A4] truncate">
            {hoveredSite
              ? `Site: ${hoveredSite}`
              : "Tap a numbered marker on the diagram or scroll for site names"}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
              disabled={zoom <= 1}
              className="h-7 px-2 rounded-[14px] text-xs font-semibold border border-[#D3D3D3] dark:border-[#35404D] bg-white dark:bg-[#222933] text-[#383636] dark:text-[#E2E8F0] disabled:opacity-45 inline-flex items-center transition"
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] min-w-[38px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.75, +(z + 0.25).toFixed(2)))}
              disabled={zoom >= 1.75}
              className="h-7 px-2 rounded-[14px] text-xs font-semibold border border-[#D3D3D3] dark:border-[#35404D] bg-white dark:bg-[#222933] text-[#383636] dark:text-[#E2E8F0] disabled:opacity-45 inline-flex items-center transition"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="h-7 px-2 rounded-[14px] text-xs font-semibold border border-[#D3D3D3] dark:border-[#35404D] bg-white dark:bg-[#222933] text-[#383636] dark:text-[#E2E8F0] inline-flex items-center transition"
                title="Reset zoom"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Content on Mobile, Single-Glance Fit on Desktop */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden sm:overflow-auto bg-white p-0 sm:px-4 sm:py-2 flex flex-col">
          {/* On mobile: crop outer white margins (-ml-[26%] w-[152%]) so the mouth fills full screen width */}
          <div
            className={`w-full shrink-0 sm:overflow-visible sm:my-auto ${
              zoom > 1 ? "overflow-auto" : "overflow-hidden"
            }`}
          >
            <div
              className="relative w-[152%] -ml-[26%] sm:ml-auto sm:mr-auto sm:w-full sm:max-w-[min(860px,calc((100dvh-165px)*1.333))] aspect-[4/3] bg-white select-none transition-transform duration-200 origin-center"
              style={{ transform: `scale(${zoom})` }}
            >
              <img
                src="/oral-cavity-diagram.jpg"
                alt="Oral Cavity Anatomical Diagram"
                draggable={false}
                className="w-full h-full object-contain block pointer-events-none"
              />

              {/* Interactive SVG Region Hit Zones & Textbook Leader Lines */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full"
              >
                {ANATOMICAL_SITES.map((item) => {
                  const isSelected = selectedSite === item.site;
                  const isHovered = hoveredSite === item.site;
                  const isActive = isSelected || isHovered;

                  return item.hotspots.map((spot, idx) => (
                    <ellipse
                      key={`${item.site}-spot-${idx}`}
                      cx={spot.x}
                      cy={spot.y}
                      rx={spot.rx}
                      ry={spot.ry}
                      onClick={() => onSelectSite(item.site)}
                      onMouseEnter={() => setHoveredSite(item.site)}
                      onMouseLeave={() => setHoveredSite(null)}
                      className="cursor-pointer transition-all duration-150"
                      fill={
                        isSelected
                          ? "rgba(0, 92, 162, 0.30)"
                          : isHovered
                            ? "rgba(13, 110, 253, 0.22)"
                            : "transparent"
                      }
                      stroke={isActive ? "#005CA2" : "transparent"}
                      strokeWidth={isActive ? "0.45" : "0"}
                      strokeDasharray={isHovered && !isSelected ? "1.2 0.8" : undefined}
                    />
                  ));
                })}

                {/* Leader Lines (Desktop / Tablet sm+) */}
                <g className="hidden sm:inline">
                  {ANATOMICAL_SITES.map((item) => {
                    const isSelected = selectedSite === item.site;
                    const isHovered = hoveredSite === item.site;
                    const isActive = isSelected || isHovered;
                    const elbowX = item.side === "left" ? 25 : 75;

                    return (
                      <g key={`${item.site}-line`} className="pointer-events-none">
                        <polyline
                          points={`${elbowX},${item.labelPos.y} ${item.target.x},${item.target.y}`}
                          fill="none"
                          stroke={isActive ? "#005CA2" : "#64748B"}
                          strokeWidth={isActive ? "0.45" : "0.26"}
                          strokeOpacity={isActive ? 1 : 0.75}
                        />
                        {isActive && (
                          <circle
                            cx={item.target.x}
                            cy={item.target.y}
                            r="1.9"
                            fill="rgba(0, 92, 162, 0.22)"
                            stroke="#005CA2"
                            strokeWidth="0.3"
                          />
                        )}
                        <circle
                          cx={item.target.x}
                          cy={item.target.y}
                          r={isActive ? "1.05" : "0.75"}
                          fill={isActive ? "#005CA2" : "#1E293B"}
                          stroke="#FFFFFF"
                          strokeWidth="0.28"
                        />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Desktop / Tablet Named Callout Pills */}
              <div className="hidden sm:block">
                {ANATOMICAL_SITES.map((item) => {
                  const isSelected = selectedSite === item.site;
                  const isHovered = hoveredSite === item.site;
                  const isLeft = item.side === "left";

                  return (
                    <button
                      key={item.site}
                      type="button"
                      onClick={() => onSelectSite(item.site)}
                      onMouseEnter={() => setHoveredSite(item.site)}
                      onMouseLeave={() => setHoveredSite(null)}
                      style={
                        isLeft
                          ? { right: "75%", top: `${item.labelPos.y}%`, transform: "translateY(-50%)" }
                          : { left: "75%", top: `${item.labelPos.y}%`, transform: "translateY(-50%)" }
                      }
                      className={`absolute px-2.5 py-1 rounded-[20px] text-[11px] leading-tight font-semibold whitespace-nowrap border shadow-sm transition-all ${
                        isSelected
                          ? "bg-[#005CA2] text-white border-[#005CA2] ring-2 ring-[#0D6EFD]/30 z-20"
                          : isHovered
                            ? "bg-[#EBF4FF] text-[#005CA2] border-[#005CA2] z-10"
                            : "bg-white/95 text-[#1E293B] border-[#CBD5E1] hover:border-[#005CA2]"
                      }`}
                    >
                      {item.site}
                    </button>
                  );
                })}
              </div>

              {/* Mobile Numbered Anatomical Marker Pins */}
              <div className="sm:hidden">
                {ANATOMICAL_SITES.map((item) => {
                  const isSelected = selectedSite === item.site;
                  return (
                    <button
                      key={`${item.site}-pin`}
                      type="button"
                      onClick={() => onSelectSite(item.site)}
                      style={{
                        left: `${item.target.x}%`,
                        top: `${item.target.y}%`,
                        transform: "translate(-50%, -50%)"
                      }}
                      aria-label={item.site}
                      className={`absolute h-7 w-7 rounded-full text-xs font-bold flex items-center justify-center border-2 shadow-md transition ${
                        isSelected
                          ? "bg-[#005CA2] text-white border-white ring-2 ring-[#0D6EFD]/50 scale-110 z-20"
                          : "bg-white/95 text-[#005CA2] border-[#005CA2]"
                      }`}
                    >
                      {item.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Scrollable Named Points List below the enlarged diagram */}
          <div className="sm:hidden shrink-0 px-3.5 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] grid grid-cols-1 gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Named Anatomical Sites (Tap to Select)
            </p>
            {ANATOMICAL_SITES.map((item) => {
              const isSelected = selectedSite === item.site;
              return (
                <button
                  key={`${item.site}-mob`}
                  type="button"
                  onClick={() => onSelectSite(item.site)}
                  className={`px-3 py-2.5 rounded-[10px] text-left text-xs font-semibold border flex items-center gap-2.5 transition ${
                    isSelected
                      ? "bg-[#005CA2] text-white border-[#005CA2] shadow-sm"
                      : "bg-white text-[#1E293B] border-[#E2E8F0]"
                  }`}
                >
                  <span
                    className={`h-6 w-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-white text-[#005CA2]" : "bg-[#005CA2] text-white"
                    }`}
                  >
                    {item.id}
                  </span>
                  <span className="truncate">{item.site}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Footer */}
        <div className="px-3.5 sm:px-5 py-2.5 bg-white dark:bg-[#191E23] border-t border-[#E2E8F0] dark:border-[#2A323B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="text-xs font-semibold text-[#64748B] dark:text-[#9CA0A4]">
              Selected:
            </span>
            {activeHighlight ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[20px] bg-[#005CA2]/10 dark:bg-[#007FDF]/20 text-[#005CA2] dark:text-[#38BDF8] text-xs font-bold">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {selectedSite || hoveredSite}
              </span>
            ) : (
              <span className="text-xs italic text-[#94A3B8]">None selected</span>
            )}
            <button
              type="button"
              onClick={() => onSelectSite("Other / Unspecified")}
              className={`px-2.5 py-1 rounded-[20px] text-xs font-semibold border transition ${
                selectedSite === "Other / Unspecified"
                  ? "bg-[#005CA2] dark:bg-[#0070C9] text-white border-[#005CA2]"
                  : "bg-[#F8FAFC] dark:bg-[#222933] text-[#475569] dark:text-[#CBD5E1] border-[#D3D3D3] dark:border-[#35404D] hover:border-[#005CA2]"
              }`}
            >
              Other / Unspecified
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-primary-clinical !min-h-[40px] px-5 text-xs sm:text-sm uppercase tracking-wide shrink-0"
          >
            Confirm Selection
          </button>
        </div>
      </div>
    </div>
  );
}
