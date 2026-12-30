import React, { useState, useRef, useEffect, Suspense, lazy } from "react";
import {
  Shield, Activity, Camera, Upload, FileText, AlertTriangle, CheckCircle,
  RefreshCw, UserCheck, FileDown, Eye, Sliders, MapPin, ClipboardList,
  Layers, ArrowLeft, ChevronRight, ChevronDown, Sun, Moon, X, Check, Box
} from "lucide-react";
import { jsPDF } from "jspdf";

const OralCavityDiagram = lazy(() => import("./components/OralCavityDiagram"));

const NOTE_TEMPLATES = [
  "Referred for urgent incisional biopsy – Head & Neck Oncology.",
  "Toluidine Blue test recommended at next visit.",
  "Follow-up in 14 days post anti-inflammatory therapy.",
  "Patient counselled regarding tobacco/areca-nut cessation.",
  "No immediate intervention; routine monitoring in 2–4 weeks.",
  "Biopsy scheduled; results pending histopathological review."
];

const LESION_SITES = [
  "Buccal Mucosa (Cheek)",
  "Tongue – Lateral Border",
  "Tongue – Dorsum",
  "Floor of Mouth",
  "Hard Palate",
  "Soft Palate",
  "Gingiva (Gums)",
  "Lip (Vermilion Border)",
  "Retromolar Trigone",
  "Other / Unspecified"
];

const LESION_DURATIONS = [
  "0-3 months",
  "3-6 months",
  "6-12 months",
  "1-2 year",
  "2-4 year",
  "Greater than 4 years"
];

const LESION_COLORS = [
  { label: "White", swatch: "#F8FAFC", border: "#94A3B8" },
  { label: "Red", swatch: "#C0392B", border: "#C0392B" },
  { label: "Red-White", swatch: "linear-gradient(135deg, #C0392B 50%, #F8FAFC 50%)", border: "#94A3B8" },
  { label: "Yellowish-White", swatch: "#FDE68A", border: "#D97706" }
];

const LESION_MORPHOLOGIES = [
  "Patch/ plaque",
  "Ulcer",
  "Exophytic/ proliferative growth",
  "Nodular / swelling",
  "Papillary / verrucous growth",
  "Erosive lesion",
  "Diffuse mucosal change",
  "Multifocal lesions",
  "Other"
];

const SMOKING_OPTIONS = ["Bidi", "Cigarette", "Hookah", "Mixed"];
const SMOKELESS_OPTIONS = ["Areca nut or Betel quid", "Gutkha", "Khaini", "Zarda", "Other"];

const HABIT_DURATIONS = [
  "Less than 1 year",
  "1-3 years",
  "3-5 years",
  "5-10 years",
  "Greater than 10 years"
];

const ASSOCIATED_SYMPTOMS = [
  "Pain",
  "Mouth ulcer/sore that does not heal",
  "Burning Sensation",
  "Difficulty in mouth opening",
  "Difficulty swallowing",
  "Bleeding",
  "Numbness or loss of sensation in the mouth/lip/tongue",
  "Lump/ swelling",
  "Abnormal loosening of teeth",
  "Chronic irritation from denture/restoration/sharp teeth",
  "Hoarseness of voice",
  "Blister in the mouth"
];

const genPatientId = () => {
  const r = Math.floor(1000 + Math.random() * 9000);
  const t = Date.now().toString(36).toUpperCase().slice(-4);
  return `PT-${r}-${t}`;
};

const createInitialHabits = () => ({
  smoking: { active: false, type: "", duration: "", frequency: "" },
  smokeless: { active: false, type: "", duration: "", frequency: "" },
  alcohol: { active: false, duration: "", frequency: "" }
});

const getTriageTier = (prob, isDark = false) => {
  if (prob >= 75) {
    return {
      tier: "HIGH RISK",
      label: "Immediate Referral / Biopsy",
      color: isDark ? "#F87171" : "#C0392B",
      pdfColor: "#C0392B",
      bgTint: isDark ? "rgba(248, 113, 113, 0.14)" : "rgba(192, 57, 43, 0.08)",
      interpretation: "Features suspicious for OPMD/OSCC",
      action: "Immediate specialist referral / biopsy consideration",
      protocol:
        "Immediate specialist assessment -> comprehensive examination -> document lesion -> biopsy/histopathological examination"
    };
  }
  if (prob >= 48) {
    return {
      tier: "MODERATE RISK",
      label: "Specialist Evaluation",
      color: isDark ? "#FBBF24" : "#B45309",
      pdfColor: "#B45309",
      bgTint: isDark ? "rgba(251, 191, 36, 0.14)" : "rgba(180, 83, 9, 0.08)",
      interpretation: "Lesion has features requiring professional evaluation",
      action: "Prompt SPECIALIST / ORAL PATHOLOGIST evaluation",
      protocol:
        "Detailed history + complete oral examination -> assess lesion size, site, color, morphology, duration, symptoms and risk factors -> eliminate possible traumatic/irritant factors -> review within 1-2 weeks -> consider adjunctive assessment and biopsy if persistent/suspicious"
    };
  }
  if (prob >= 20) {
    return {
      tier: "LOW RISK",
      label: "Routine Monitoring",
      color: isDark ? "#38BDF8" : "#005CA2",
      pdfColor: "#005CA2",
      bgTint: isDark ? "rgba(56, 189, 248, 0.14)" : "rgba(0, 92, 162, 0.08)",
      interpretation: "Lesion appears clinically innocuous / low-risk",
      action: "Routine examination and monitoring",
      protocol:
        "Clinical examination -> identify/remove local irritants -> tobacco/areca-nut cessation advice -> photograph/document lesion -> reassess in 2-4 weeks if lesion persists"
    };
  }
  return {
    tier: "NORMAL",
    label: "Routine Screening",
    color: isDark ? "#34D399" : "#198754",
    pdfColor: "#198754",
    bgTint: isDark ? "rgba(52, 211, 153, 0.14)" : "rgba(25, 135, 84, 0.08)",
    interpretation: "No clinically evident suspicious lesion detected",
    action: "No intervention. Continue routine oral examination.",
    protocol: "Routine screening"
  };
};

// Shared styling for selectable option pills — distinct from bold clinical labels
const optionPillClass = (active) =>
  `min-h-[38px] px-3.5 py-1.5 rounded-[20px] text-[13px] border transition-all ${
    active
      ? "bg-[#005CA2] dark:bg-[#0070C9] text-white border-[#005CA2] dark:border-[#007FDF] font-semibold shadow-sm"
      : "bg-[#F8FAFC] dark:bg-[#131920] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#2E3742] font-medium hover:border-[#005CA2] dark:hover:border-[#007FDF] hover:text-[#005CA2] dark:hover:text-white"
  }`;

function CardHeader({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#E5E7EB] dark:border-[#2A323B]">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-[10px] bg-[#005CA2]/10 dark:bg-[#007FDF]/15 flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5 text-[#005CA2] dark:text-[#38BDF8]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base sm:text-[17px] font-bold uppercase tracking-wide text-[#0F172A] dark:text-[#F5F8FB] leading-snug">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs font-normal text-[#64748B] dark:text-[#9CA0A4] mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

function ClinicalSelect({ value, options, onChange, placeholder = "-- Select --", className = "" }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="clinical-input w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span
          className={`truncate text-sm ${
            value
              ? "text-[#1E293B] dark:text-[#F5F8FB] font-medium"
              : "text-[#7A7A7A] dark:text-[#7E8A97] font-normal"
          }`}
        >
          {value || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] dark:text-[#9CA0A4] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute z-30 mt-1.5 w-full rounded-[8px] border border-[#D3D3D3] dark:border-[#2E3742] bg-white dark:bg-[#191E23] shadow-card max-h-64 overflow-y-auto py-1.5"
        >
          {placeholder && (
            <button
              type="button"
              role="option"
              aria-selected={!value}
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className={`w-full px-3.5 py-2.5 text-left text-[13px] flex items-center justify-between gap-2 transition ${
                !value
                  ? "bg-[#005CA2]/10 dark:bg-[#007FDF]/20 text-[#005CA2] dark:text-[#F5F8FB] font-semibold"
                  : "text-[#64748B] dark:text-[#9CA0A4] hover:bg-[#F6F6F6] dark:hover:bg-[#222933]"
              }`}
            >
              <span>{placeholder}</span>
              {!value && <Check className="h-4 w-4 text-[#005CA2] dark:text-[#38BDF8] shrink-0" />}
            </button>
          )}
          {options.map((opt) => {
            const isSelected = value === opt;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2.5 text-left text-[13px] flex items-center justify-between gap-2 transition ${
                  isSelected
                    ? "bg-[#005CA2]/10 dark:bg-[#007FDF]/20 text-[#005CA2] dark:text-[#F5F8FB] font-semibold"
                    : "text-[#383636] dark:text-[#CBD5E1] font-medium hover:bg-[#F6F6F6] dark:hover:bg-[#222933]"
                }`}
              >
                <span className="truncate">{opt}</span>
                {isSelected && <Check className="h-4 w-4 text-[#005CA2] dark:text-[#38BDF8] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function HabitRow({ label, data, options, onToggle, onChangeField }) {
  return (
    <div className="rounded-[10px] border border-[#E2E8F0] dark:border-[#2A323B] bg-[#F8FAFC] dark:bg-[#222933] p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13.5px] font-bold text-[#1E293B] dark:text-[#F5F8FB]">{label}</span>
        <div className="inline-flex rounded-[20px] border border-[#D3D3D3] dark:border-[#35404D] bg-white dark:bg-[#131920] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggle(false)}
            className={`min-h-[34px] px-4 rounded-[20px] text-xs font-semibold uppercase tracking-wide transition ${
              !data.active
                ? "bg-[#005CA2] dark:bg-[#0070C9] text-white shadow-sm"
                : "text-[#64748B] dark:text-[#9CA0A4] hover:text-[#1E293B] dark:hover:text-white"
            }`}
          >
            No
          </button>
          <button
            type="button"
            onClick={() => onToggle(true)}
            className={`min-h-[34px] px-4 rounded-[20px] text-xs font-semibold uppercase tracking-wide transition ${
              data.active
                ? "bg-[#005CA2] dark:bg-[#0070C9] text-white shadow-sm"
                : "text-[#64748B] dark:text-[#9CA0A4] hover:text-[#1E293B] dark:hover:text-white"
            }`}
          >
            Yes
          </button>
        </div>
      </div>

      {data.active && (
        <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#2E3742] flex flex-col gap-4">
          {options && (
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-2">
                Select Type
              </label>
              <div className="flex flex-wrap gap-2">
                {options.map((opt) => {
                  const selected = data.type === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeField("type", selected ? "" : opt)}
                      className={optionPillClass(selected)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1.5">
                Duration (Years)
              </label>
              <ClinicalSelect
                value={data.duration}
                options={HABIT_DURATIONS}
                onChange={(val) => onChangeField("duration", val)}
                placeholder="-- Select Duration --"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1.5">
                Frequency (Per Day)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={data.frequency}
                onChange={(e) => onChangeField("frequency", e.target.value)}
                placeholder="e.g., 4"
                className="clinical-input w-full"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SymptomsMultiSelect({ selected, onToggle, onClear }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center justify-between gap-2 mb-2">
        <label className="clinical-label !mb-0">
          Associated Symptoms <span className="font-normal text-[#64748B] dark:text-[#9CA0A4]">(Multiple)</span>
        </label>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-semibold text-[#005CA2] dark:text-[#38BDF8] hover:underline shrink-0"
          >
            Clear all ({selected.length})
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className="clinical-input w-full flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span
          className={`truncate text-sm ${
            selected.length
              ? "text-[#1E293B] dark:text-[#F5F8FB] font-medium"
              : "text-[#7A7A7A] dark:text-[#7E8A97] font-normal"
          }`}
        >
          {selected.length > 0
            ? `${selected.length} symptom${selected.length > 1 ? "s" : ""} selected`
            : "-- Select Associated Symptoms --"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#64748B] dark:text-[#9CA0A4] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-20 mt-1.5 w-full rounded-[8px] border border-[#D3D3D3] dark:border-[#2E3742] bg-white dark:bg-[#191E23] shadow-card max-h-64 overflow-y-auto py-1.5">
          {ASSOCIATED_SYMPTOMS.map((symptom) => {
            const isChecked = selected.includes(symptom);
            return (
              <button
                key={symptom}
                type="button"
                onClick={() => onToggle(symptom)}
                className={`w-full px-3.5 py-2.5 text-left text-[13px] flex items-start gap-3 transition ${
                  isChecked
                    ? "bg-[#005CA2]/10 dark:bg-[#007FDF]/20 text-[#005CA2] dark:text-[#F5F8FB] font-semibold"
                    : "text-[#383636] dark:text-[#CBD5E1] font-medium hover:bg-[#F6F6F6] dark:hover:bg-[#222933]"
                }`}
              >
                <span
                  className={`mt-0.5 h-4 w-4 rounded-[4px] border flex items-center justify-center shrink-0 transition ${
                    isChecked
                      ? "bg-[#005CA2] dark:bg-[#007FDF] border-[#005CA2] dark:border-[#007FDF] text-white"
                      : "border-[#CBD5E1] dark:border-[#3E4A59] bg-white dark:bg-[#131920]"
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className="leading-snug">{symptom}</span>
              </button>
            );
          })}
        </div>
      )}

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {selected.map((symptom) => (
            <span
              key={symptom}
              className="inline-flex items-center gap-1.5 max-w-full px-3 py-1 rounded-[20px] bg-[#005CA2]/10 dark:bg-[#007FDF]/20 text-[#005CA2] dark:text-[#BAE6FD] border border-[#005CA2]/25 dark:border-[#007FDF]/35 text-xs font-medium text-left"
            >
              <span className="break-words">{symptom}</span>
              <button
                type="button"
                onClick={() => onToggle(symptom)}
                aria-label={`Remove ${symptom}`}
                className="hover:text-[#C0392B] dark:hover:text-[#F87171] transition shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("oralshield_theme") || "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("oralshield_theme", next);
      return next;
    });
  };

  const [stage, setStage] = useState("intake");

  const [patientIdMode, setPatientIdMode] = useState("auto");
  const [patientInfo, setPatientInfo] = useState({
    id: genPatientId(),
    name: "",
    age: "",
    gender: "Male",
    location: "",
    occupation: ""
  });

  const [lesionSite, setLesionSite] = useState("");
  const [showLesionDiagram, setShowLesionDiagram] = useState(false);
  const [lesionDuration, setLesionDuration] = useState("");
  const [lesionColor, setLesionColor] = useState("");
  const [lesionMorphology, setLesionMorphology] = useState("");

  const [habits, setHabits] = useState(createInitialHabits);
  const [symptoms, setSymptoms] = useState([]);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [gradcamAlpha, setGradcamAlpha] = useState(0.4);
  const [gradcamMode, setGradcamMode] = useState("sidebyside");
  const [doctorNotes, setDoctorNotes] = useState("");
  const [error, setError] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handlePatientIdModeChange = (mode) => {
    setPatientIdMode(mode);
    if (mode === "auto") {
      setPatientInfo((prev) => ({ ...prev, id: genPatientId() }));
    } else {
      setPatientInfo((prev) => ({ ...prev, id: "" }));
    }
  };

  const updateHabitToggle = (habitKey, active) => {
    setHabits((prev) => ({
      ...prev,
      [habitKey]: active
        ? { ...prev[habitKey], active: true }
        : habitKey === "alcohol"
          ? { active: false, duration: "", frequency: "" }
          : { active: false, type: "", duration: "", frequency: "" }
    }));
  };

  const updateHabitField = (habitKey, field, value) => {
    setHabits((prev) => ({
      ...prev,
      [habitKey]: { ...prev[habitKey], [field]: value }
    }));
  };

  const toggleSymptom = (symptom) => {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const processFile = (file) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    setError(null);
    setSelectedImage(file);
    const r = new FileReader();
    r.onloadend = () => setImagePreview(r.result);
    r.readAsDataURL(file);
  };

  const runDiagnosis = async () => {
    if (!selectedImage) {
      setError("Please upload a lesion image first.");
      return;
    }
    setAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    try {
      const formData = new FormData();
      if (typeof selectedImage === "string") {
        const blob = await fetch(selectedImage).then((r) => r.blob());
        formData.append("file", blob, "captured_lesion.jpg");
      } else {
        formData.append("file", selectedImage);
      }
      const response = await fetch(`${backendUrl}/predict?gradcam=true`, {
        method: "POST",
        body: formData
      });
      if (!response.ok) {
        const e = await response.json();
        throw new Error(e.detail || "API error.");
      }
      const result = await response.json();
      setAnalysisResult(result);
      setStage("results");
      setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50);
    } catch (err) {
      setError(err.message || "Network Error: Could not reach diagnostic server.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setAnalysisResult(null);
    setError(null);
    setDoctorNotes("");
    setLesionSite("");
    setLesionDuration("");
    setLesionColor("");
    setLesionMorphology("");
    setHabits(createInitialHabits());
    setSymptoms([]);
    setPatientIdMode("auto");
    setPatientInfo({
      id: genPatientId(),
      name: "",
      age: "",
      gender: "Male",
      location: "",
      occupation: ""
    });
    setStage("intake");
  };

  const insertNoteTemplate = (t) => setDoctorNotes((prev) => (prev ? `${prev}\n${t}` : t));

  const getImageFormat = (uri) => {
    const m = uri?.match(/^data:image\/(\w+);base64,/);
    if (m) {
      const f = m[1].toUpperCase();
      return f === "JPG" ? "JPEG" : f;
    }
    return "JPEG";
  };

  const formatHabitSummary = (label, data, includeType = true) => {
    if (!data.active) return `${label}: No`;
    const parts = [];
    if (includeType && data.type) parts.push(data.type);
    if (data.duration) parts.push(`Duration: ${data.duration}`);
    if (data.frequency !== "") parts.push(`Freq: ${data.frequency}/day`);
    return `${label}: Yes${parts.length ? ` (${parts.join(", ")})` : ""}`;
  };

  const exportPDFReport = () => {
    if (!analysisResult) return;
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pw = doc.internal.pageSize.getWidth();
      const ph = doc.internal.pageSize.getHeight();
      const m = 18;
      const cw = pw - 2 * m;
      const triage = getTriageTier(analysisResult.suspicion_probability, false);

      const ensureSpace = (neededHeight, yPos) => {
        if (yPos + neededHeight > ph - 20) {
          doc.addPage();
          return 20;
        }
        return yPos;
      };

      doc.setFillColor(0, 92, 162);
      doc.rect(0, 0, pw, 36, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("ORALSHIELD AI", m, 15);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text("Clinical Intraoral Mucosal Screening & Explainability Assistant", m, 22);
      doc.text("Hospital Diagnostic Report", m, 28);
      doc.setFontSize(8.5);
      doc.text(`Date: ${new Date().toLocaleString()}`, pw - m - 58, 15);
      doc.text(
        `Patient ID: ${patientInfo.id || "UNSPECIFIED"} (${patientIdMode === "auto" ? "Auto" : "Manual"})`,
        pw - m - 58,
        21
      );
      doc.text(`Triage: ${triage.tier}`, pw - m - 58, 27);

      let y = 46;

      doc.setTextColor(0, 92, 162);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("I. PATIENT INFORMATION", m, y);
      y += 2.5;
      doc.setDrawColor(221, 221, 221);
      doc.setLineWidth(0.4);
      doc.line(m, y, pw - m, y);
      y += 6;

      doc.setTextColor(35, 35, 36);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(`Patient ID: ${patientInfo.id || "Not provided"}`, m, y);
      doc.text(`Age / Gender: ${patientInfo.age || "-"} yrs / ${patientInfo.gender}`, m + 92, y);
      y += 5.5;
      doc.text(`Full Name: ${patientInfo.name || "UNSPECIFIED"}`, m, y);
      doc.text(`Location: ${patientInfo.location || "Not recorded"}`, m + 92, y);
      y += 5.5;
      doc.text(`Occupation: ${patientInfo.occupation || "Not recorded"}`, m, y);
      doc.text(`Lesion Site: ${lesionSite || "Not recorded"}`, m + 92, y);
      y += 5.5;
      doc.text(`Lesion Duration: ${lesionDuration || "Not recorded"}`, m, y);
      doc.text(`Color: ${lesionColor || "Not tagged"}`, m + 92, y);
      y += 5.5;
      doc.text(`Morphology: ${lesionMorphology || "Not tagged"}`, m, y);
      y += 9;

      doc.setTextColor(0, 92, 162);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("II. RISK FACTORS & ASSOCIATED SYMPTOMS", m, y);
      y += 2.5;
      doc.line(m, y, pw - m, y);
      y += 6;

      doc.setTextColor(56, 54, 54);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);

      const habitLines = [
        formatHabitSummary("Smoking", habits.smoking, true),
        formatHabitSummary("Smokeless Tobacco / Areca", habits.smokeless, true),
        formatHabitSummary("Alcohol Consumption", habits.alcohol, false),
        `Associated Symptoms: ${symptoms.length ? symptoms.join(", ") : "None reported"}`
      ];

      habitLines.forEach((line) => {
        const wrapped = doc.splitTextToSize(line, cw);
        y = ensureSpace(wrapped.length * 4.5 + 2, y);
        doc.text(wrapped, m, y);
        y += wrapped.length * 4.5 + 1.5;
      });
      y += 3;

      const protocolLines = doc.splitTextToSize(`Clinical Protocol: ${triage.protocol}`, cw - 10);
      const interpLines = doc.splitTextToSize(`Suggested Interpretation: ${triage.interpretation}`, cw - 10);
      const actionLines = doc.splitTextToSize(`Recommended Action: ${triage.action}`, cw - 10);
      const boxHeight = 20 + (protocolLines.length + interpLines.length + actionLines.length) * 4.5 + 6;
      y = ensureSpace(boxHeight + 6, y);

      doc.setFillColor(246, 248, 250);
      doc.setDrawColor(0, 92, 162);
      doc.roundedRect(m, y, cw, boxHeight, 2, 2, "FD");
      let by = y + 7;
      doc.setTextColor(0, 92, 162);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`III. DIAGNOSTIC ANALYTICS — ${triage.tier}`, m + 5, by);
      by += 6;

      doc.setTextColor(35, 35, 36);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(
        `Risk Index: ${analysisResult.suspicion_probability}%   |   Confidence: ${analysisResult.confidence}%   |   Threshold: >= ${analysisResult.threshold.toFixed(2)}`,
        m + 5,
        by
      );
      by += 6;

      doc.setFont("helvetica", "normal");
      doc.text(interpLines, m + 5, by);
      by += interpLines.length * 4.5 + 1.5;
      doc.setFont("helvetica", "bold");
      doc.text(actionLines, m + 5, by);
      by += actionLines.length * 4.5 + 1.5;
      doc.setFont("helvetica", "normal");
      doc.text(protocolLines, m + 5, by);

      y += boxHeight + 8;

      y = ensureSpace(78, y);
      doc.setTextColor(0, 92, 162);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("IV. CLINICAL INTRAORAL PHOTOGRAPHIC VISUALIZATION", m, y);
      y += 2.5;
      doc.setDrawColor(221, 221, 221);
      doc.line(m, y, pw - m, y);
      y += 6;

      const iw = 78;
      const ih = 58;
      doc.setTextColor(35, 35, 36);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("Original Intraoral Photograph", m, y);
      doc.text("Grad-CAM Explainability Map", pw - m - iw, y);
      y += 3;

      doc.setDrawColor(211, 211, 211);
      doc.rect(m, y, iw, ih);
      try {
        doc.addImage(imagePreview, getImageFormat(imagePreview), m, y, iw, ih);
      } catch {}
      doc.rect(pw - m - iw, y, iw, ih);
      if (analysisResult.gradcam_image) {
        try {
          doc.addImage(`data:image/jpeg;base64,${analysisResult.gradcam_image}`, "JPEG", pw - m - iw, y, iw, ih);
        } catch {}
      }
      y += ih + 8;

      y = ensureSpace(46, y);
      doc.setTextColor(0, 92, 162);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("V. DENTAL PATHOLOGIST NOTES & SIGNOFF", m, y);
      y += 2.5;
      doc.line(m, y, pw - m, y);
      y += 5;

      doc.setDrawColor(211, 211, 211);
      doc.rect(m, y, cw, 20);
      doc.setTextColor(56, 54, 54);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(doc.splitTextToSize(doctorNotes || "No notes recorded.", cw - 6), m + 3, y + 5.5);
      y += 26;

      doc.setDrawColor(102, 102, 102);
      doc.line(pw - m - 55, y, pw - m, y);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text("Dental Pathologist Signature", pw - m - 53, y + 4);
      doc.setFont("helvetica", "normal");
      doc.text("Registration No: _________________", pw - m - 53, y + 8.5);

      doc.setFillColor(255, 245, 245);
      doc.setDrawColor(192, 57, 43);
      doc.rect(m, y - 2, cw - 62, 11, "FD");
      doc.setTextColor(153, 51, 51);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.text("CLINICAL DISCLAIMER: Screening aid only. Final diagnosis must be", m + 3, y + 2);
      doc.text("confirmed by a licensed dental pathologist. Biopsy if clinically indicated.", m + 3, y + 6);

      doc.save(
        `OralShield_Report_${(patientInfo.name || patientInfo.id || "Patient").replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`
      );
    } catch (e) {
      console.error(e);
      setError("Failed to generate PDF report.");
    }
  };

  const isDark = theme === "dark";

  return (
    <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden bg-[#F6F6F6] dark:bg-[#0A1015] text-[#383636] dark:text-[#F5F8FB] font-sans transition-colors">
      {/* Top Healthcare Navigation Bar */}
      <header className="sticky top-0 z-30 h-[79px] bg-[#F8F9FA] dark:bg-[#121820]/95 backdrop-blur-md shadow-nav border-b border-[#DDDDDD]/70 dark:border-[#242D38] px-3 sm:px-6 lg:px-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-[10px] bg-[#005CA2] dark:bg-[#0070C9] flex items-center justify-center shadow-btn shrink-0">
            <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-bold uppercase tracking-wide text-[#0F172A] dark:text-[#F5F8FB] leading-none truncate">
              OralShield AI
            </h1>
            <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA0A4] mt-1 hidden sm:block">
              Clinical Oral Mucosal Screening &amp; Triage Suite
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {stage === "results" && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-filled-inverse px-3 sm:px-4 text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>New Case</span>
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-white dark:bg-[#222933] border border-[#D3D3D3] dark:border-[#35404D] shadow-iconBtn flex items-center justify-center text-[#005CA2] dark:text-[#38BDF8] hover:bg-[#F0F6FC] dark:hover:bg-[#2B3440] transition"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle color theme"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Clinical Hero Sub-Band */}
      <div className="bg-[#005CA2] dark:bg-gradient-to-r dark:from-[#0B2540] dark:to-[#103863] border-b border-transparent dark:border-[#1E4976] text-white py-5 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1300px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-white/80">
              {stage === "intake"
                ? "Step 1 of 2 — Patient Intake & Image Upload"
                : "Step 2 of 2 — Diagnostic Analytics & Report"}
            </p>
            <h2 className="text-lg sm:text-2xl font-bold mt-0.5 leading-tight">
              {stage === "intake"
                ? "Clinical Screening Intake Form"
                : "Diagnostic Photographic Analytics"}
            </h2>
          </div>
          <div className="text-xs sm:text-sm font-semibold text-white bg-white/15 border border-white/20 px-4 py-2 rounded-[20px] self-start sm:self-auto max-w-full truncate">
            {patientInfo.id ? `Active ID: ${patientInfo.id}` : "Manual Patient ID Pending"}
          </div>
        </div>
      </div>

      {stage === "intake" ? (
        <main className="flex-1 max-w-[1300px] w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {/* LEFT COLUMN: Patient Intake + Lesion Metadata */}
          <section className="flex flex-col gap-5 sm:gap-6 min-w-0">
            {/* I. Patient Intake Records */}
            <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6">
              <CardHeader
                icon={UserCheck}
                title="I. Patient Intake Records"
                subtitle="Demographics and registration details"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="clinical-label !mb-0">Patient ID</label>
                    <div className="inline-flex rounded-[20px] border border-[#D3D3D3] dark:border-[#35404D] bg-[#F6F6F6] dark:bg-[#131920] p-0.5">
                      <button
                        type="button"
                        onClick={() => handlePatientIdModeChange("auto")}
                        className={`px-3 py-1.5 rounded-[20px] text-xs font-semibold transition ${
                          patientIdMode === "auto"
                            ? "bg-[#005CA2] dark:bg-[#0070C9] text-white"
                            : "text-[#64748B] dark:text-[#9CA0A4] hover:text-[#1E293B] dark:hover:text-white"
                        }`}
                      >
                        Auto-Generated
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePatientIdModeChange("manual")}
                        className={`px-3 py-1.5 rounded-[20px] text-xs font-semibold transition ${
                          patientIdMode === "manual"
                            ? "bg-[#005CA2] dark:bg-[#0070C9] text-white"
                            : "text-[#64748B] dark:text-[#9CA0A4] hover:text-[#1E293B] dark:hover:text-white"
                        }`}
                      >
                        Manual Entry
                      </button>
                    </div>
                  </div>

                  {patientIdMode === "auto" ? (
                    <div className="flex items-center gap-2">
                      <div className="clinical-input flex-1 min-w-0 truncate flex items-center font-semibold text-[#005CA2] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#131920]">
                        {patientInfo.id}
                      </div>
                      <button
                        type="button"
                        onClick={() => setPatientInfo((p) => ({ ...p, id: genPatientId() }))}
                        className="h-[44px] px-3 sm:px-3.5 rounded-[6px] border border-[#D3D3D3] dark:border-[#35404D] bg-white dark:bg-[#222933] text-[#005CA2] dark:text-[#E2E8F0] hover:border-[#005CA2] dark:hover:border-[#007FDF] transition inline-flex items-center gap-1.5 text-xs font-semibold shrink-0"
                        title="Regenerate Patient ID"
                      >
                        <RefreshCw className="h-4 w-4" />
                        <span className="hidden sm:inline">Regenerate</span>
                      </button>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={patientInfo.id}
                      onChange={(e) => setPatientInfo((p) => ({ ...p, id: e.target.value }))}
                      placeholder="Enter patient ID manually (e.g., BHRC-1042)..."
                      className="clinical-input w-full"
                    />
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="clinical-label">Full Name</label>
                  <input
                    type="text"
                    value={patientInfo.name}
                    onChange={(e) => setPatientInfo((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Enter patient's full name..."
                    className="clinical-input w-full"
                  />
                </div>

                <div>
                  <label className="clinical-label">Age (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={patientInfo.age}
                    onChange={(e) => setPatientInfo((p) => ({ ...p, age: e.target.value }))}
                    placeholder="Age"
                    className="clinical-input w-full"
                  />
                </div>

                <div>
                  <label className="clinical-label">Gender</label>
                  <ClinicalSelect
                    value={patientInfo.gender}
                    options={["Male", "Female", "Other"]}
                    onChange={(val) => setPatientInfo((p) => ({ ...p, gender: val }))}
                    placeholder=""
                  />
                </div>

                <div>
                  <label className="clinical-label">Place / Location</label>
                  <input
                    type="text"
                    value={patientInfo.location}
                    onChange={(e) => setPatientInfo((p) => ({ ...p, location: e.target.value }))}
                    placeholder="City, town, or district..."
                    className="clinical-input w-full"
                  />
                </div>

                <div>
                  <label className="clinical-label">Occupation</label>
                  <input
                    type="text"
                    value={patientInfo.occupation}
                    onChange={(e) => setPatientInfo((p) => ({ ...p, occupation: e.target.value }))}
                    placeholder="Patient occupation..."
                    className="clinical-input w-full"
                  />
                </div>
              </div>
            </div>

            {/* IV, V, VI: Lesion Site, Duration & Visual Descriptors */}
            <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6 flex-1 flex flex-col">
              <CardHeader
                icon={MapPin}
                title="Lesion Site & Clinical Metadata"
                subtitle="Duration and visual descriptors"
              />

              <div className="flex flex-col gap-6">
                <div>
                  <label className="clinical-label">Anatomical Lesion Site</label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <ClinicalSelect
                      value={lesionSite}
                      options={LESION_SITES}
                      onChange={(val) => setLesionSite(val)}
                      placeholder="-- Select Site --"
                      className="flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLesionDiagram(true)}
                      className="btn-filled-inverse px-4 text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
                    >
                      <Box className="h-4 w-4 text-[#005CA2] dark:text-[#38BDF8]" />
                      <span>Choose from Diagram</span>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#252D37]">
                  <label className="clinical-label">Lesion Duration</label>
                  <div className="flex flex-wrap gap-2">
                    {LESION_DURATIONS.map((d) => {
                      const active = lesionDuration === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setLesionDuration((prev) => (prev === d ? "" : d))}
                          className={optionPillClass(active)}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#252D37]">
                  <label className="clinical-label">Visual Descriptor — Color</label>
                  <div className="flex flex-wrap gap-2">
                    {LESION_COLORS.map(({ label, swatch, border }) => {
                      const active = lesionColor === label;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setLesionColor((prev) => (prev === label ? "" : label))}
                          className={`${optionPillClass(active)} inline-flex items-center gap-2`}
                        >
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{
                              background: swatch,
                              border: `1px solid ${active ? "#FFFFFF" : border}`
                            }}
                          />
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#252D37]">
                  <label className="clinical-label">Visual Descriptor — Morphology</label>
                  <div className="flex flex-wrap gap-2">
                    {LESION_MORPHOLOGIES.map((m) => {
                      const active = lesionMorphology === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setLesionMorphology((prev) => (prev === m ? "" : m))}
                          className={`${optionPillClass(active)} text-left`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: Habit History, Symptoms & Image Upload */}
          <section className="flex flex-col gap-5 sm:gap-6 min-w-0">
            {/* II & III: Patient Habit, Risk History & Associated Symptoms */}
            <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6">
              <CardHeader
                icon={ClipboardList}
                title="II. Habit, Risk History & Symptoms"
                subtitle="Tobacco, alcohol exposure, and clinical symptoms"
              />

              <div className="flex flex-col gap-4">
                <HabitRow
                  label="Smoking"
                  data={habits.smoking}
                  options={SMOKING_OPTIONS}
                  onToggle={(active) => updateHabitToggle("smoking", active)}
                  onChangeField={(field, val) => updateHabitField("smoking", field, val)}
                />

                <HabitRow
                  label="Smokeless"
                  data={habits.smokeless}
                  options={SMOKELESS_OPTIONS}
                  onToggle={(active) => updateHabitToggle("smokeless", active)}
                  onChangeField={(field, val) => updateHabitField("smokeless", field, val)}
                />

                <HabitRow
                  label="Alcohol Consumption"
                  data={habits.alcohol}
                  options={null}
                  onToggle={(active) => updateHabitToggle("alcohol", active)}
                  onChangeField={(field, val) => updateHabitField("alcohol", field, val)}
                />

                <div className="pt-2">
                  <SymptomsMultiSelect
                    selected={symptoms}
                    onToggle={toggleSymptom}
                    onClear={() => setSymptoms([])}
                  />
                </div>
              </div>
            </div>

            {/* Oral Mucosa Image Upload & Analyze */}
            <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6 flex-1 flex flex-col">
              <CardHeader
                icon={Camera}
                title="Oral Mucosa Input Source"
                subtitle="Upload clinical intraoral photograph"
              />

              <div className={!imagePreview ? "flex-1 flex flex-col justify-center min-h-[240px]" : ""}>
                {!imagePreview ? (
                  <div
                    className="rounded-[10px] border-2 border-dashed border-[#D3D3D3] dark:border-[#2E3742] hover:border-[#005CA2] dark:hover:border-[#007FDF] bg-[#F8FAFC] dark:bg-[#131920] p-6 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer group transition"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const f = e.dataTransfer.files[0];
                      if (f) processFile(f);
                    }}
                    onClick={() => document.getElementById("fileIn").click()}
                  >
                    <div className="h-14 w-14 rounded-full bg-[#005CA2]/10 dark:bg-[#007FDF]/15 flex items-center justify-center mb-4 group-hover:scale-105 transition">
                      <Upload className="h-7 w-7 text-[#005CA2] dark:text-[#38BDF8]" />
                    </div>
                    <p className="text-sm font-semibold text-[#1E293B] dark:text-[#F5F8FB]">
                      Drag &amp; drop intraoral photograph or click to browse
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#9CA0A4] mt-1 mb-5">
                      Supports JPG, JPEG, or PNG images
                    </p>
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="btn-filled-inverse px-6 inline-flex items-center justify-center text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Browse Files
                      <input
                        id="fileIn"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files[0]) processFile(e.target.files[0]);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-[10px] bg-black border border-[#D3D3D3] dark:border-[#2E3742]">
                    <img
                      src={imagePreview}
                      alt="Mucosa Preview"
                      className="w-full h-auto max-h-[320px] object-contain mx-auto block"
                    />
                    <div className="absolute top-3 right-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedImage(null);
                          setImagePreview(null);
                          setAnalysisResult(null);
                        }}
                        className="h-11 w-11 rounded-full bg-white/90 text-[#232324] shadow-iconBtn flex items-center justify-center hover:bg-white transition"
                        title="Remove image"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 p-3.5 rounded-[8px] bg-[#C0392B]/10 dark:bg-[#F87171]/15 border border-[#C0392B]/30 dark:border-[#F87171]/35 text-[#C0392B] dark:text-[#FCA5A5] flex items-start gap-2.5 text-sm font-medium">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-[#2A323B] flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={runDiagnosis}
                  disabled={analyzing || !selectedImage}
                  className="btn-primary-clinical flex-1 px-5 text-sm sm:text-base uppercase tracking-wide flex items-center justify-center gap-2"
                >
                  {analyzing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Analyzing Mucosal Patterns...
                    </>
                  ) : (
                    <>
                      <Activity className="h-4 w-4" />
                      Run Diagnostic Triage
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-filled-inverse px-6 text-sm uppercase tracking-wide"
                >
                  Reset
                </button>
              </div>
            </div>
          </section>
        </main>
      ) : (
        analysisResult &&
        (() => {
          const triage = getTriageTier(analysisResult.suspicion_probability, isDark);
          const isSus = analysisResult.prediction === "Sus";

          return (
            <div className="flex-1 flex flex-col">
              {/* Patient Summary Ribbon */}
              <div className="bg-white dark:bg-[#121820] border-b border-[#DDDDDD] dark:border-[#242D38] px-4 sm:px-6 lg:px-10 py-3">
                <div className="max-w-[1300px] mx-auto flex flex-wrap items-center justify-between gap-2.5 text-xs font-medium">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
                    <span className="font-bold text-[#005CA2] dark:text-[#38BDF8]">
                      ID: {patientInfo.id || "Unspecified"}
                    </span>
                    {patientInfo.name && (
                      <span className="font-semibold text-[#1E293B] dark:text-[#F5F8FB]">
                        {patientInfo.name}
                      </span>
                    )}
                    {(patientInfo.age || patientInfo.gender) && (
                      <span className="text-[#64748B] dark:text-[#9CA0A4]">
                        {patientInfo.age ? `${patientInfo.age} yrs` : "-"} / {patientInfo.gender}
                      </span>
                    )}
                    {patientInfo.location && (
                      <span className="text-[#64748B] dark:text-[#9CA0A4]">{patientInfo.location}</span>
                    )}
                    {patientInfo.occupation && (
                      <span className="text-[#64748B] dark:text-[#9CA0A4]">{patientInfo.occupation}</span>
                    )}
                    {lesionSite && (
                      <span className="text-[#64748B] dark:text-[#9CA0A4]">{lesionSite}</span>
                    )}
                  </div>
                  <span
                    className="px-3 py-1 rounded-[20px] text-xs font-bold uppercase tracking-wide shrink-0"
                    style={{ color: triage.color, backgroundColor: triage.bgTint }}
                  >
                    {triage.tier}
                  </span>
                </div>
              </div>

              <main className="flex-1 max-w-[1300px] w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                {/* LEFT: Images & Grad-CAM */}
                <section className="flex flex-col gap-5 sm:gap-6 min-w-0">
                  <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6">
                    <CardHeader
                      icon={Camera}
                      title="Intraoral Photograph"
                      subtitle="Original submitted clinical image"
                    />
                    <div className="overflow-hidden rounded-[8px] bg-black border border-[#DDDDDD] dark:border-[#2A323B]">
                      <img
                        src={imagePreview}
                        alt="Original"
                        className="w-full block"
                        style={{ maxHeight: 260, objectFit: "contain", background: "#000" }}
                      />
                    </div>
                  </div>

                  <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6 flex-1">
                    <CardHeader
                      icon={Layers}
                      title="Grad-CAM Explainability"
                      subtitle="Model attention activation map"
                      action={
                        <div className="inline-flex rounded-[20px] border border-[#D3D3D3] dark:border-[#35404D] bg-[#F6F6F6] dark:bg-[#131920] p-0.5 shrink-0 self-start">
                          <button
                            type="button"
                            onClick={() => setGradcamMode("sidebyside")}
                            className={`px-3 py-1.5 rounded-[20px] text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                              gradcamMode === "sidebyside"
                                ? "bg-[#005CA2] dark:bg-[#0070C9] text-white"
                                : "text-[#64748B] dark:text-[#9CA0A4]"
                            }`}
                          >
                            <Layers className="h-3.5 w-3.5" />
                            Side-by-Side
                          </button>
                          <button
                            type="button"
                            onClick={() => setGradcamMode("overlay")}
                            className={`px-3 py-1.5 rounded-[20px] text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                              gradcamMode === "overlay"
                                ? "bg-[#005CA2] dark:bg-[#0070C9] text-white"
                                : "text-[#64748B] dark:text-[#9CA0A4]"
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Blend
                          </button>
                        </div>
                      }
                    />

                    {analysisResult.gradcam_image ? (
                      <div className="flex flex-col gap-4">
                        {gradcamMode === "sidebyside" && (
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#9CA0A4] text-center mb-1.5">
                                Original
                              </p>
                              <div className="rounded-[8px] border border-[#DDDDDD] dark:border-[#2A323B] overflow-hidden bg-black">
                                <img src={imagePreview} alt="Original" className="w-full h-auto block" />
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#9CA0A4] text-center mb-1.5">
                                Heatmap
                              </p>
                              <div className="rounded-[8px] border border-[#DDDDDD] dark:border-[#2A323B] overflow-hidden bg-black">
                                <img
                                  src={`data:image/jpeg;base64,${analysisResult.gradcam_image}`}
                                  alt="Gradcam"
                                  className="w-full h-auto block"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {gradcamMode === "overlay" && (
                          <>
                            <div
                              className="relative rounded-[8px] border border-[#DDDDDD] dark:border-[#2A323B] bg-black overflow-hidden"
                              style={{ maxHeight: 300 }}
                            >
                              <img
                                src={imagePreview}
                                alt="Base"
                                className="w-full block"
                                style={{ maxHeight: 300, objectFit: "contain" }}
                              />
                              <img
                                src={`data:image/jpeg;base64,${analysisResult.gradcam_image}`}
                                alt="Overlay"
                                style={{ opacity: gradcamAlpha }}
                                className="absolute inset-0 w-full h-full object-contain transition-opacity duration-200"
                              />
                            </div>
                            <div className="rounded-[8px] bg-[#F8FAFC] dark:bg-[#222933] border border-[#E2E8F0] dark:border-[#2A323B] p-3.5 flex flex-col gap-2">
                              <div className="flex justify-between text-xs font-semibold text-[#64748B] dark:text-[#9CA0A4]">
                                <span>Original</span>
                                <span className="text-[#005CA2] dark:text-[#38BDF8]">
                                  Blend {Math.round(gradcamAlpha * 100)}%
                                </span>
                                <span>Heatmap</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <Eye className="h-4 w-4 text-[#64748B] dark:text-[#9CA0A4] shrink-0" />
                                <div
                                  className="flex-1 relative flex items-center cursor-grab active:cursor-grabbing select-none"
                                  style={{ height: 28 }}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const update = (clientX) => {
                                      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
                                      setGradcamAlpha(Math.round((x / rect.width) * 20) / 20);
                                    };
                                    update(e.clientX);
                                    const onMove = (ev) => update(ev.clientX);
                                    const onUp = () => {
                                      window.removeEventListener("mousemove", onMove);
                                      window.removeEventListener("mouseup", onUp);
                                    };
                                    window.addEventListener("mousemove", onMove);
                                    window.addEventListener("mouseup", onUp);
                                  }}
                                  onTouchStart={(e) => {
                                    e.preventDefault();
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const update = (touch) => {
                                      const x = Math.max(0, Math.min(touch.clientX - rect.left, rect.width));
                                      setGradcamAlpha(Math.round((x / rect.width) * 20) / 20);
                                    };
                                    update(e.touches[0]);
                                    const onMove = (ev) => update(ev.touches[0]);
                                    const onEnd = () => {
                                      window.removeEventListener("touchmove", onMove);
                                      window.removeEventListener("touchend", onEnd);
                                    };
                                    window.addEventListener("touchmove", onMove, { passive: false });
                                    window.addEventListener("touchend", onEnd);
                                  }}
                                >
                                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 rounded-full bg-[#D3D3D3] dark:bg-[#35404D]">
                                    <div
                                      className="h-full rounded-full bg-[#005CA2] dark:bg-[#007FDF]"
                                      style={{ width: `${gradcamAlpha * 100}%` }}
                                    />
                                  </div>
                                  <div
                                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#005CA2] dark:bg-[#007FDF] border-2 border-white shadow-md"
                                    style={{ left: `${gradcamAlpha * 100}%` }}
                                  />
                                </div>
                                <Sliders className="h-4 w-4 text-[#64748B] dark:text-[#9CA0A4] shrink-0" />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 rounded-[8px] border border-[#DDDDDD] dark:border-[#2A323B] text-center text-sm text-[#64748B] dark:text-[#9CA0A4]">
                        Heatmap not returned from server.
                      </div>
                    )}
                  </div>
                </section>

                {/* RIGHT: Diagnostic Analytics & Clinical Protocol */}
                <section className="flex flex-col gap-5 sm:gap-6 min-w-0">
                  <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6">
                    <CardHeader
                      icon={FileText}
                      title="VII. Diagnostic Analytics"
                      subtitle="Risk stratification and clinical protocol"
                    />

                    {/* Risk Status Card */}
                    <div className="rounded-[10px] border border-[#E2E8F0] dark:border-[#2A323B] overflow-hidden mb-5">
                      <div
                        className="flex items-center justify-between gap-2 px-4 py-3.5 border-b border-[#E2E8F0] dark:border-[#2A323B]"
                        style={{
                          backgroundColor: triage.bgTint,
                          borderLeftWidth: 4,
                          borderLeftColor: triage.color
                        }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isSus ? (
                            <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: triage.color }} />
                          ) : (
                            <CheckCircle className="h-5 w-5 shrink-0" style={{ color: triage.color }} />
                          )}
                          <span className="font-bold text-sm text-[#0F172A] dark:text-[#F5F8FB] leading-snug">
                            {triage.interpretation}
                          </span>
                        </div>
                        <span
                          className="text-xs font-bold uppercase tracking-wide shrink-0 ml-2"
                          style={{ color: triage.color }}
                        >
                          {triage.tier}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 divide-x divide-[#E2E8F0] dark:divide-[#2A323B] bg-white dark:bg-[#131920]">
                        <div className="px-2.5 sm:px-4 py-3.5 sm:py-4">
                          <span className="block text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#9CA0A4] mb-1">
                            Risk Index
                          </span>
                          <span className="text-lg sm:text-2xl font-bold" style={{ color: triage.color }}>
                            {analysisResult.suspicion_probability}%
                          </span>
                        </div>
                        <div className="px-2.5 sm:px-4 py-3.5 sm:py-4">
                          <span className="block text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#9CA0A4] mb-1">
                            Confidence
                          </span>
                          <span className="text-lg sm:text-2xl font-bold text-[#0F172A] dark:text-[#F5F8FB]">
                            {analysisResult.confidence}%
                          </span>
                        </div>
                        <div className="px-2.5 sm:px-4 py-3.5 sm:py-4">
                          <span className="block text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-[#9CA0A4] mb-1">
                            Threshold
                          </span>
                          <span className="text-lg sm:text-2xl font-bold text-[#64748B] dark:text-[#9CA0A4]">
                            &ge;{analysisResult.threshold.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Protocol Table */}
                    <div className="rounded-[10px] border border-[#E2E8F0] dark:border-[#2A323B] divide-y divide-[#E2E8F0] dark:divide-[#2A323B] bg-[#F8FAFC] dark:bg-[#222933]">
                      <div className="px-4 py-3.5">
                        <span className="block text-xs font-bold uppercase tracking-wide text-[#64748B] dark:text-[#9CA0A4] mb-1">
                          Recommended Action
                        </span>
                        <p className="text-sm font-bold" style={{ color: triage.color }}>
                          {triage.action}
                        </p>
                      </div>
                      <div className="px-4 py-3.5">
                        <span className="block text-xs font-bold uppercase tracking-wide text-[#64748B] dark:text-[#9CA0A4] mb-1">
                          Clinical Protocol
                        </span>
                        <p className="text-sm text-[#383636] dark:text-[#E2E8F0] leading-relaxed">
                          {triage.protocol}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Pathologist Review Notes */}
                  <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)] dark:border dark:border-[#2A323B] p-4 sm:p-6">
                    <CardHeader
                      icon={FileText}
                      title="Pathologist Review Notes"
                      subtitle="Quick clinical templates and remarks"
                    />
                    <div className="flex flex-wrap gap-2 mb-3">
                      {NOTE_TEMPLATES.map((t, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => insertNoteTemplate(t)}
                          title={t}
                          className="text-xs font-medium rounded-[6px] border border-[#E2E8F0] dark:border-[#2E3742] bg-[#F8FAFC] dark:bg-[#131920] text-[#475569] dark:text-[#CBD5E1] hover:border-[#005CA2] dark:hover:border-[#007FDF] hover:text-[#005CA2] dark:hover:text-white px-3 py-1.5 transition max-w-full sm:max-w-[230px] truncate"
                        >
                          + {t}
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows="4"
                      value={doctorNotes}
                      onChange={(e) => setDoctorNotes(e.target.value)}
                      placeholder="Add clinical observations, biopsy scheduling, or remarks..."
                      className="clinical-input w-full resize-none"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={exportPDFReport}
                      className="btn-primary-clinical flex-1 px-5 text-sm sm:text-base uppercase tracking-wide flex items-center justify-center gap-2"
                    >
                      <FileDown className="h-4 w-4 shrink-0" />
                      Download Patient PDF Report
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn-filled-inverse px-6 text-sm uppercase tracking-wide"
                    >
                      New Case
                    </button>
                  </div>
                </section>
              </main>
            </div>
          );
        })()
      )}

      {/* Interactive 3D Oral Cavity Diagram Modal (lazy-loaded on click) */}
      {showLesionDiagram && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-[#0A1015]/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white dark:bg-[#191E23] rounded-[12px] shadow-card p-6 flex items-center gap-3 text-sm font-semibold text-[#0F172A] dark:text-[#F5F8FB]">
                <RefreshCw className="h-5 w-5 text-[#005CA2] animate-spin" />
                Loading Oral Cavity Diagram...
              </div>
            </div>
          }
        >
          <OralCavityDiagram
            selectedSite={lesionSite}
            onSelectSite={(site) => setLesionSite(site)}
            onClose={() => setShowLesionDiagram(false)}
          />
        </Suspense>
      )}

      {/* Analyzing Overlay */}
      {analyzing && (
        <div className="fixed inset-0 bg-[#0A1015]/75 backdrop-blur-sm flex flex-col items-center justify-center z-50 px-4">
          <div className="bg-white dark:bg-[#191E23] dark:border dark:border-[#2A323B] rounded-[12px] shadow-card p-8 max-w-sm w-full flex flex-col items-center text-center">
            <div className="relative h-16 w-16 flex items-center justify-center mb-5">
              <div className="absolute inset-0 rounded-full border-4 border-[#005CA2]/20 dark:border-[#007FDF]/20 border-t-[#005CA2] dark:border-t-[#007FDF] animate-spin" />
              <Activity className="h-7 w-7 text-[#005CA2] dark:text-[#38BDF8]" />
            </div>
            <h3 className="text-lg font-bold uppercase tracking-wide text-[#0F172A] dark:text-[#F5F8FB]">
              Analyzing Image
            </h3>
            <p className="text-sm text-[#64748B] dark:text-[#9CA0A4] mt-2">
              Processing intraoral photograph through diagnostic screening model...
            </p>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white dark:bg-[#121820] border-t border-[#DDDDDD] dark:border-[#242D38] py-5 px-4 sm:px-6 lg:px-10 mt-auto">
        <div className="max-w-[1300px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#9CA0A4] text-center sm:text-left">
          <span>
            &copy; {new Date().getFullYear()} OralShield AI Diagnostic Suite. Clinical Screening &amp; Triage Assistant.
          </span>
          <span className="font-bold uppercase tracking-wider text-[#005CA2] dark:text-[#38BDF8]">
            OralShield AI
          </span>
        </div>
      </footer>
    </div>
  );
}
