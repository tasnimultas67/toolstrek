"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import {
  AlertCircle,
  Calculator,
  Download,
  GraduationCap,
  X,
  ChevronDown,
} from "lucide-react";
import { Hind_Siliguri } from "next/font/google";
import subjectData from "./cgpaSubjectData.json";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const GRADES = [
  { grade: "A+", point: 4, markRange: "80% and above" },
  { grade: "A", point: 3.75, markRange: "75% to less than 80%" },
  { grade: "A-", point: 3.5, markRange: "70% to less than 75%" },
  { grade: "B+", point: 3.25, markRange: "65% to less than 70%" },
  { grade: "B", point: 3, markRange: "60% to less than 65%" },
  { grade: "B-", point: 2.75, markRange: "55% to less than 60%" },
  { grade: "C+", point: 2.5, markRange: "50% to less than 55%" },
  { grade: "C", point: 2.25, markRange: "45% to less than 50%" },
  { grade: "D", point: 2, markRange: "40% to less than 45%" },
  { grade: "F", point: 0, markRange: "Less than 40%" },
];

const COPYRIGHT_NAME = "Tasnimul Haque";

function getGradePoint(grade) {
  return GRADES.find((item) => item.grade === grade)?.point ?? null;
}

function getOptions(source) {
  return Object.keys(source || {});
}

function ResultTable({ rows, compact = false }) {
  return (
    <table className="w-full min-w-[42rem] border-collapse bg-white text-sm dark:bg-slate-900">
      <caption className="sr-only">CGPA result subject and credit breakdown</caption>
      <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
          <tr>
            <th scope="col" className="border-b border-slate-200 px-4 py-3 text-left font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
              Subject
            </th>
            <th scope="col" className="border-b border-slate-200 px-4 py-3 text-center font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
              Grade
            </th>
            <th scope="col" className="border-b border-slate-200 px-4 py-3 text-center font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
              Grade point
            </th>
            <th scope="col" className="border-b border-slate-200 px-4 py-3 text-center font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
              Credits
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row) => (
            <tr key={row.key} className="odd:bg-white even:bg-slate-50/70 dark:odd:bg-slate-900 dark:even:bg-slate-800/40">
              <td
                className={`px-4 py-3 text-slate-700 dark:text-slate-200 ${
                  compact ? "text-sm" : ""
                }`}
              >
                {row.name} ({row.code})
              </td>
              <td className="px-4 py-3 text-center font-semibold text-slate-900 dark:text-slate-100">
                {row.grade}
              </td>
              <td className="px-4 py-3 text-center tabular-nums text-slate-700 dark:text-slate-200">
                {row.point}
              </td>
              <td className="px-4 py-3 text-center tabular-nums text-slate-700 dark:text-slate-200">
                {row.credit}
              </td>
            </tr>
          ))}
        </tbody>
    </table>
  );
}

// Modern GradeSelect with portal-based dropdown to escape table overflow clipping
function GradeSelect({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownStyle, setDropdownStyle] = useState({});
  const buttonRef = useRef(null);
  const inputRef = useRef(null);

  const filteredGrades = GRADES.filter((item) =>
    item.grade.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const selectedGrade = GRADES.find((item) => item.grade === value);

  // Recalculate dropdown position whenever it opens or on scroll/resize
  useEffect(() => {
    if (!isOpen || !buttonRef.current) return;

    const updatePosition = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Estimate full height: search box (~44px) + each item (~36px) + padding (~8px)
      const estimatedHeight = 44 + filteredGrades.length * 36 + 8;
      const spaceBelow = window.innerHeight - rect.bottom;
      const showAbove =
        spaceBelow < estimatedHeight && rect.top > estimatedHeight;

      setDropdownStyle({
        position: "fixed",
        left: rect.left,
        width: Math.max(rect.width, 160),
        zIndex: 9999,
        ...(showAbove
          ? { bottom: window.innerHeight - rect.top + 4 }
          : { top: rect.bottom + 4 }),
      });
    };

    updatePosition();
    // Focus search input without scrolling the page
    inputRef.current?.focus({ preventScroll: true });

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, filteredGrades.length]);

  const dropdown = isOpen ? (
    <>
      {/* Backdrop to close on outside click */}
      <div
        className="fixed inset-0"
        style={{ zIndex: 9998 }}
        onClick={() => {
          setIsOpen(false);
          setSearchTerm("");
        }}
      />
      {/* Dropdown: no max-height so all items show without a scrollbar */}
      <div
        style={dropdownStyle}
        className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl overflow-hidden"
      >
        <div className="bg-white dark:bg-gray-800 p-2 border-b border-gray-100 dark:border-gray-700">
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search grade..."
            className="w-full rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-2 py-1 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        <div className="py-1">
          {filteredGrades.map((item) => (
            <button
              key={item.grade}
              onClick={() => {
                onChange(item.grade);
                setIsOpen(false);
                setSearchTerm("");
              }}
              className={`w-full px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 ${
                value === item.grade
                  ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{item.grade}</span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {item.point.toFixed(2)}
                </span>
              </div>
            </button>
          ))}
          {filteredGrades.length === 0 && (
            <div className="px-3 py-2 text-sm text-gray-400 dark:text-gray-500">
              No grades found
            </div>
          )}
        </div>
      </div>
    </>
  ) : null;

  return (
    <div className="relative inline-block w-24">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-9 w-full items-center justify-between rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-2 text-sm text-gray-900 dark:text-gray-100 transition-all duration-200 hover:border-indigo-400 dark:hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900"
      >
        <span
          className={
            selectedGrade
              ? "text-gray-900 dark:text-gray-100"
              : "text-gray-400 dark:text-gray-500"
          }
        >
          {selectedGrade ? selectedGrade.grade : "গ্রেড"}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {/* Portal: renders outside the table DOM to avoid overflow clipping */}
      {typeof document !== "undefined" &&
        ReactDOM.createPortal(dropdown, document.body)}
    </div>
  );
}

// Modern FieldSelect with custom dropdown
function FieldSelect({
  label,
  value,
  onChange,
  disabled,
  options,
  placeholder,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </span>
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`flex h-11 w-full items-center justify-between rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 transition-all duration-200 hover:border-indigo-400 dark:hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 ${
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
          }`}
        >
          <span
            className={
              value
                ? "text-gray-900 dark:text-gray-100"
                : "text-gray-400 dark:text-gray-500"
            }
          >
            {value || placeholder}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && !disabled && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <div className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg shadow-black/5 animate-in slide-in-from-top-2 duration-200">
              <div className="sticky top-0 bg-white dark:bg-gray-800 p-2 border-b border-gray-100 dark:border-gray-700">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()}...`}
                  className="w-full rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-2 py-1 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
              <div className="py-1">
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        onChange(option);
                        setIsOpen(false);
                        setSearchTerm("");
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 ${
                        value === option
                          ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {option}
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-gray-400 dark:text-gray-500">
                    No results found
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </label>
  );
}

function canvasTextLines(ctx, text, maxWidth) {
  const words = String(text ?? "").trim().split(/\s+/u).filter(Boolean);
  const lines = [];
  let line = "";

  const splitLongWord = (word) => {
    const graphemes =
      typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (part) => part.segment)
        : Array.from(word);
    let chunk = "";

    graphemes.forEach((grapheme) => {
      const candidate = `${chunk}${grapheme}`;
      if (chunk && ctx.measureText(candidate).width > maxWidth) {
        lines.push(chunk);
        chunk = grapheme;
      } else {
        chunk = candidate;
      }
    });

    return chunk;
  };

  words.forEach((word) => {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      return;
    }

    if (line) lines.push(line);
    line = "";

    if (ctx.measureText(word).width > maxWidth) {
      line = splitLongWord(word);
    } else {
      line = word;
    }
  });

  if (line) lines.push(line);
  return lines;
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = canvasTextLines(ctx, text, maxWidth);
  lines.forEach((lineText, index) =>
    ctx.fillText(lineText, x, y + index * lineHeight),
  );
  return lines;
}

function traceRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function fillRoundedRect(ctx, x, y, width, height, radius, color) {
  traceRoundedRect(ctx, x, y, width, height, radius);
  ctx.fillStyle = color;
  ctx.fill();
}

export default function CGPACalculator() {
  const [studentName, setStudentName] = useState("");
  const [program, setProgram] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [coreGrades, setCoreGrades] = useState([]);
  const [optionalGrades, setOptionalGrades] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const resultCloseButtonRef = useRef(null);

  const departmentOptions = useMemo(
    () => getOptions(subjectData[program]),
    [program],
  );

  const yearOptions = useMemo(
    () => getOptions(subjectData[program]?.[department]),
    [program, department],
  );

  const selectedData = useMemo(
    () =>
      subjectData[program]?.[department]?.[year] || {
        core: [],
        optional: [],
        optionalLimit: 0,
      },
    [program, department, year],
  );

  const coreSubjects = useMemo(() => selectedData.core || [], [selectedData]);
  const optionalSubjects = useMemo(
    () => selectedData.optional || [],
    [selectedData],
  );
  const optionalLimit = selectedData.optionalLimit || 0;

  const resultRows = useMemo(() => {
    const coreRows = coreSubjects.map((subject, index) => {
      const grade = coreGrades[index] || "-";
      const point = getGradePoint(grade);

      return {
        key: `core-${subject.code}-${index}`,
        name: subject.name,
        code: subject.code,
        grade,
        point: point === null ? "-" : point.toFixed(2),
        credit: subject.credit,
      };
    });

    const optionalRows = optionalSubjects
      .map((subject, index) => {
        const grade = optionalGrades[index];
        if (!grade) return null;
        const point = getGradePoint(grade);

        return {
          key: `optional-${subject.code}-${index}`,
          name: subject.name,
          code: subject.code,
          grade,
          point: point === null ? "-" : point.toFixed(2),
          credit: subject.credit,
        };
      })
      .filter(Boolean);

    return [...coreRows, ...optionalRows];
  }, [coreGrades, coreSubjects, optionalGrades, optionalSubjects]);

  const totalCredits = useMemo(
    () => resultRows.reduce((total, row) => total + Number(row.credit || 0), 0),
    [resultRows],
  );

  useEffect(() => {
    if (!result) return;

    const previousActiveElement = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setResult(null);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    resultCloseButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus?.();
    };
  }, [result]);

  const resetAfterProgram = (nextProgram) => {
    setProgram(nextProgram);
    setDepartment("");
    setYear("");
    setCoreGrades([]);
    setOptionalGrades([]);
    setResult(null);
    setError("");
  };

  const resetAfterDepartment = (nextDepartment) => {
    setDepartment(nextDepartment);
    setYear("");
    setCoreGrades([]);
    setOptionalGrades([]);
    setResult(null);
    setError("");
  };

  const resetAfterYear = (nextYear) => {
    setYear(nextYear);
    setCoreGrades([]);
    setOptionalGrades([]);
    setResult(null);
    setError("");
  };

  const updateCoreGrade = (index, grade) => {
    setCoreGrades((current) => {
      const next = [...current];
      next[index] = grade;
      return next;
    });
  };

  const updateOptionalGrade = (index, grade) => {
    setOptionalGrades((current) => {
      const next = [...current];
      next[index] = grade;
      return next;
    });
  };

  const calculateCgpa = () => {
    setResult(null);
    setError("");
    setDownloadError("");

    if (!studentName.trim()) {
      setError("আপনার নাম লিখুন।");
      return;
    }

    if (!program || !department || !year) {
      setError("প্রোগ্রাম, বিভাগ এবং ইয়ার নির্বাচন করুন।");
      return;
    }

    const coreComplete = coreSubjects.every((_, index) => coreGrades[index]);
    const selectedOptionalGrades = optionalGrades.filter(Boolean);

    if (!coreComplete) {
      setError("সব Core বিষয়ের গ্রেড পূরণ করুন।");
      return;
    }

    if (selectedOptionalGrades.length !== optionalLimit) {
      setError(`অপশনাল বিষয়ের মধ্যে ${optionalLimit} টি গ্রেড দিতে হবে।`);
      return;
    }

    let weightedPoints = 0;
    let totalCredits = 0;

    coreSubjects.forEach((subject, index) => {
      const point = getGradePoint(coreGrades[index]);
      if (point !== null) {
        weightedPoints += point * subject.credit;
        totalCredits += subject.credit;
      }
    });

    optionalSubjects.forEach((subject, index) => {
      const grade = optionalGrades[index];
      const point = getGradePoint(grade);
      if (grade && point !== null) {
        weightedPoints += point * subject.credit;
        totalCredits += subject.credit;
      }
    });

    if (!totalCredits) {
      setError("CGPA হিসাব করার জন্য অন্তত একটি গ্রেড প্রয়োজন।");
      return;
    }

    setResult((weightedPoints / totalCredits).toFixed(2));
  };

  const downloadResult = async () => {
    if (!result) return;

    setIsDownloading(true);
    setDownloadError("");

    try {
      const width = 1280;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = 1;

      let ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is unavailable in this browser.");

      const calculatorShell = document.querySelector(".cgpa-calculator-shell");
      const canvasFont =
        calculatorShell && window.getComputedStyle(calculatorShell).fontFamily
          ? window.getComputedStyle(calculatorShell).fontFamily
          : "Arial, sans-serif";
      const font = (weight, size) => `${weight} ${size}px ${canvasFont}`;
      if (document.fonts) {
        await document.fonts.ready;
        await Promise.all([
          document.fonts.load(font(400, 20)),
          document.fonts.load(font(500, 18)),
          document.fonts.load(font(600, 42)),
        ]);
      }

      const tableX = 88;
      const tableWidth = 1104;
      const columns = [540, 146, 210, 208];
      const tableHeaderHeight = 64;
      const rowMetrics = resultRows.map((row) => {
        ctx.font = font(400, 20);
        const lines = canvasTextLines(
          ctx,
          `${row.name} (${row.code})`,
          columns[0] - 40,
        );

        return {
          row,
          lines,
          height: Math.max(72, lines.length * 26 + 32),
        };
      });

      const infoItems = [
        { label: "STUDENT", value: studentName.trim() || "Student" },
        { label: "PROGRAM", value: program },
        { label: "DEPARTMENT & YEAR", value: `${department} · ${year}` },
      ];
      ctx.font = font(500, 18);
      const infoLines = infoItems.map((item) =>
        canvasTextLines(ctx, item.value, 320),
      );
      const infoY = 278;
      const infoHeight = Math.max(
        96,
        ...infoLines.map((lines) => lines.length * 24 + 54),
      );
      const sectionTitleY = infoY + infoHeight + 48;
      const tableY = sectionTitleY + 30;
      const tableBottom =
        tableY +
        tableHeaderHeight +
        rowMetrics.reduce((height, item) => height + item.height, 0);
      const hasCongratulations = parseFloat(result) > 3;
      const congratulationsY = tableBottom + 38;
      const footerY = tableBottom + (hasCongratulations ? 94 : 38);
      const height = Math.max(820, footerY + 116);

      canvas.height = height;
      ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is unavailable in this browser.");

      const cardX = 48;
      const cardY = 36;
      const cardWidth = width - cardX * 2;
      const cardHeight = height - cardY * 2;
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "#f4f3ff");
      gradient.addColorStop(0.5, "#f8fafc");
      gradient.addColorStop(1, "#ecfdf5");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      fillRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 28, "#ffffff");

      const accent = ctx.createLinearGradient(cardX, 0, cardX + cardWidth, 0);
      accent.addColorStop(0, "#7c3aed");
      accent.addColorStop(0.55, "#4f46e5");
      accent.addColorStop(1, "#059669");
      fillRoundedRect(ctx, cardX + 28, cardY + 18, cardWidth - 56, 7, 4, accent);

      fillRoundedRect(ctx, 88, 76, 48, 48, 14, "#6d28d9");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = font(600, 26);
      ctx.fillStyle = "#ffffff";
      ctx.fillText("T", 112, 101);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = font(600, 25);
      ctx.fillStyle = "#0f172a";
      ctx.fillText("ToolsTrek", 150, 105);
      ctx.font = font(400, 15);
      ctx.fillStyle = "#64748b";
      ctx.fillText("ACADEMIC RESULT REPORT", 150, 127);

      const generatedDate = new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
      }).format(new Date());
      ctx.textAlign = "right";
      ctx.font = font(500, 15);
      ctx.fillStyle = "#64748b";
      ctx.fillText("Generated", 1192, 91);
      ctx.font = font(600, 17);
      ctx.fillStyle = "#334155";
      ctx.fillText(generatedDate, 1192, 116);

      ctx.textAlign = "left";
      ctx.font = font(600, 12);
      ctx.fillStyle = "#6d28d9";
      ctx.fillText("NATIONAL UNIVERSITY BANGLADESH", 88, 166);
      ctx.font = font(600, 40);
      ctx.fillStyle = "#0f172a";
      ctx.fillText("CGPA Result", 88, 212);
      ctx.font = font(400, 18);
      ctx.fillStyle = "#64748b";
      ctx.fillText("A clear summary of your selected academic record", 88, 240);

      const scoreGradient = ctx.createLinearGradient(852, 150, 1192, 260);
      scoreGradient.addColorStop(0, "#059669");
      scoreGradient.addColorStop(1, "#0f766e");
      fillRoundedRect(ctx, 852, 150, 340, 112, 20, scoreGradient);
      ctx.textAlign = "left";
      ctx.font = font(600, 13);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillText("FINAL CGPA", 878, 181);
      ctx.font = font(600, 48);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(result, 878, 235);
      ctx.font = font(500, 17);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fillText("out of 4.00", 1010, 233);

      const infoGap = 16;
      const infoWidth = (tableWidth - infoGap * 2) / 3;
      infoItems.forEach((item, index) => {
        const x = tableX + index * (infoWidth + infoGap);
        fillRoundedRect(ctx, x, infoY, infoWidth, infoHeight, 16, "#f8fafc");
        traceRoundedRect(ctx, x, infoY, infoWidth, infoHeight, 16);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = "left";
        ctx.font = font(600, 12);
        ctx.fillStyle = "#64748b";
        ctx.fillText(item.label, x + 18, infoY + 27);
        ctx.font = font(500, 18);
        ctx.fillStyle = "#0f172a";
        wrapCanvasText(
          ctx,
          item.value,
          x + 18,
          infoY + 56,
          infoWidth - 36,
          24,
        );
      });

      ctx.font = font(600, 22);
      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "left";
      ctx.fillText("Subject breakdown", tableX, sectionTitleY);
      ctx.font = font(500, 15);
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "right";
      ctx.fillText(
        `${resultRows.length} subjects · ${totalCredits} credits`,
        tableX + tableWidth,
        sectionTitleY,
      );

      fillRoundedRect(ctx, tableX, tableY, tableWidth, tableHeaderHeight, 12, "#f1f5f9");
      traceRoundedRect(ctx, tableX, tableY, tableWidth, tableHeaderHeight, 12);
      ctx.strokeStyle = "#dbe3ef";
      ctx.lineWidth = 1;
      ctx.stroke();

      const headers = ["Subject / বিষয়", "Grade / গ্রেড", "Grade point", "Credits"];
      let x = tableX;
      ctx.font = font(600, 16);
      ctx.fillStyle = "#475569";
      headers.forEach((header, index) => {
        const isSubject = index === 0;
        ctx.textAlign = isSubject ? "left" : "center";
        ctx.fillText(
          header,
          isSubject ? x + 18 : x + columns[index] / 2,
          tableY + 39,
        );
        x += columns[index];
      });

      let currentY = tableY + tableHeaderHeight;
      rowMetrics.forEach(({ row, lines, height: rowHeight }, index) => {
        ctx.fillStyle = index % 2 === 0 ? "#ffffff" : "#f8fafc";
        ctx.fillRect(tableX, currentY, tableWidth, rowHeight);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tableX, currentY + rowHeight);
        ctx.lineTo(tableX + tableWidth, currentY + rowHeight);
        ctx.stroke();

        ctx.fillStyle = "#1e293b";
        ctx.textAlign = "left";
        const firstLineY =
          currentY + (rowHeight - lines.length * 26) / 2 + 20;
        lines.forEach((line, lineIndex) => {
          ctx.fillText(line, tableX + 18, firstLineY + lineIndex * 26);
        });

        const values = [row.grade, row.point, String(row.credit)];
        let valueX = tableX + columns[0];
        values.forEach((value, valueIndex) => {
          const columnIndex = valueIndex + 1;
          ctx.textAlign = "center";
          ctx.font = valueIndex === 0 ? font(600, 18) : font(500, 18);
          ctx.fillStyle = valueIndex === 0 ? "#0f172a" : "#475569";
          ctx.fillText(
            value,
            valueX + columns[columnIndex] / 2,
            currentY + rowHeight / 2 + 7,
          );
          valueX += columns[columnIndex];
        });

        currentY += rowHeight;
      });

      if (hasCongratulations) {
        fillRoundedRect(
          ctx,
          tableX,
          tableBottom + 18,
          tableWidth,
          52,
          14,
          "#ecfdf5",
        );
        ctx.textAlign = "center";
        ctx.font = font(600, 18);
        ctx.fillStyle = "#047857";
        ctx.fillText(
          "Congratulations on your outstanding result!",
          width / 2,
          congratulationsY,
        );
      }

      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(tableX, footerY - 18);
      ctx.lineTo(tableX + tableWidth, footerY - 18);
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.font = font(500, 14);
      ctx.fillStyle = "#64748b";
      ctx.fillText("Generated by ToolsTrek CGPA Calculator", tableX, footerY + 8);
      ctx.textAlign = "right";
      ctx.fillText(`Copyright © ${COPYRIGHT_NAME}`, tableX + tableWidth, footerY + 8);

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error("The result image could not be encoded.");

      const link = document.createElement("a");
      const objectUrl = URL.createObjectURL(blob);
      link.href = objectUrl;
      const safeName = studentName
        .trim()
        .replace(/[\\/:*?"<>|]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/^-|-$/g, "");
      link.download = `CGPA-Result-${safeName || "Student"}-${result}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (downloadError) {
      console.error("Unable to generate the CGPA result image:", downloadError);
      setDownloadError("The image could not be generated. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className={`${hindSiliguri.className} cgpa-calculator-shell min-h-screen pb-10 text-gray-900 dark:text-gray-100`}
    >
      <div className="mx-auto ">
        <section className="rounded-lg border border-gray-200 dark:border-gray-700 bg-[#f9fafb] dark:bg-gray-900 p-4 shadow-sm sm:p-6">
          <label className="mb-4 block">
            <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              নাম
            </span>
            <input
              type="text"
              value={studentName}
              onChange={(event) => {
                setStudentName(event.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="আপনার নাম লিখুন"
              className="h-11 w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-gray-100 outline-none transition placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <FieldSelect
              label="প্রোগ্রাম"
              value={program}
              onChange={resetAfterProgram}
              options={getOptions(subjectData)}
              placeholder="প্রোগ্রাম নির্বাচন করুন"
            />
            <FieldSelect
              label="বিভাগ"
              value={department}
              onChange={resetAfterDepartment}
              disabled={!program}
              options={departmentOptions}
              placeholder="বিভাগ নির্বাচন করুন"
            />
            <FieldSelect
              label="ইয়ার"
              value={year}
              onChange={resetAfterYear}
              disabled={!department}
              options={yearOptions}
              placeholder="ইয়ার নির্বাচন করুন"
            />
          </div>

          {(coreSubjects.length > 0 || optionalSubjects.length > 0) && (
            <div className="mt-6 overflow-x-auto text-sm">
              <table className="w-full min-w-180 border-collapse border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-left text-gray-900 dark:text-gray-100">
                      বিষয়
                    </th>
                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                      গ্রেড
                    </th>
                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                      প্রাপ্ত পয়েন্ট
                    </th>
                    <th className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                      ক্রেডিট
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {coreSubjects.map((subject, index) => {
                    const point = getGradePoint(coreGrades[index]);

                    return (
                      <tr key={`core-${subject.code}-${index}`}>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-gray-800 dark:text-gray-200">
                          {subject.name} ({subject.code})
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center">
                          <GradeSelect
                            value={coreGrades[index] || ""}
                            onChange={(grade) => updateCoreGrade(index, grade)}
                          />
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                          {point === null ? "" : point.toFixed(2)}
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                          {subject.credit}
                        </td>
                      </tr>
                    );
                  })}

                  {optionalSubjects.length > 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="bg-gray-200 dark:bg-gray-700 px-4 py-2 text-center font-semibold text-gray-900 dark:text-gray-100"
                      >
                        Optional Subjects (যেকোনো {optionalLimit} টি)
                      </td>
                    </tr>
                  )}

                  {optionalSubjects.map((subject, index) => {
                    const point = getGradePoint(optionalGrades[index]);

                    return (
                      <tr key={`optional-${subject.code}-${index}`}>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-gray-800 dark:text-gray-200">
                          {subject.name} ({subject.code})
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center">
                          <GradeSelect
                            value={optionalGrades[index] || ""}
                            onChange={(grade) =>
                              updateOptionalGrade(index, grade)
                            }
                          />
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                          {point === null ? "" : point.toFixed(2)}
                        </td>
                        <td className="border border-gray-300 dark:border-gray-600 px-4 py-2 text-center text-gray-900 dark:text-gray-100">
                          {subject.credit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {/* Error */}
          {error && (
            <div className="mt-5 flex items-center justify-center gap-2 rounded-md bg-red-50 dark:bg-red-900/20 px-4 py-3 text-center text-sm font-medium text-red-700 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {/* Calculate Button */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={calculateCgpa}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-indigo-600 dark:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-indigo-700 dark:hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-200/50 dark:hover:shadow-indigo-900/30 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-800 transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Calculator className="h-4 w-4" />
              CGPA ক্যালকুলেট করুন
            </button>
          </div>
        </section>

        <section className="mx-auto mt-10">
          <h2 className="mb-4 text-center text-xl font-semibold text-gray-900 dark:text-gray-100">
            National University Bangladesh Grading System
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-130 border-collapse border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm">
              <thead className="bg-gray-100 dark:bg-gray-700">
                <tr>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center text-gray-900 dark:text-gray-100">
                    Grade
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center text-gray-900 dark:text-gray-100">
                    Grade Point
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center text-gray-900 dark:text-gray-100">
                    Marks Range
                  </th>
                </tr>
              </thead>
              <tbody>
                {GRADES.map((item) => (
                  <tr key={item.grade} className="relative">
                    <td className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center font-medium text-gray-900 dark:text-gray-100">
                      {item.grade}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center text-gray-900 dark:text-gray-100">
                      {item.point.toFixed(2)}
                    </td>
                    <td className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-center text-gray-900 dark:text-gray-100">
                      {item.markRange}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {result && (
        <div
          data-tool-fullscreen-mode="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-sm animate-in fade-in duration-200 sm:p-6"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cgpa-result-title"
            aria-describedby="cgpa-result-description"
            className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-white/70 bg-white shadow-2xl shadow-slate-950/30 animate-in slide-in-from-bottom-4 duration-300 dark:border-slate-700 dark:bg-slate-950 sm:max-h-[calc(100dvh-3rem)]"
          >
            <div className="h-1.5 shrink-0 bg-gradient-to-r from-purple-600 via-indigo-500 to-emerald-500" />

            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-4 py-4 dark:border-slate-800 sm:px-7 sm:py-5">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-800 dark:border-purple-900/70 dark:bg-purple-950/50 dark:text-purple-200">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  National University report
                </span>
                <h2
                  id="cgpa-result-title"
                  className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
                >
                  Your CGPA result
                </h2>
                <p
                  id="cgpa-result-description"
                  className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300"
                >
                  Review your subject grades and download a polished result image.
                </p>
              </div>
              <button
                ref={resultCloseButtonRef}
                type="button"
                onClick={() => setResult(null)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Close result"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 sm:p-7">
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Student
                    </p>
                    <p className="mt-2 break-words text-base font-semibold text-slate-900 dark:text-white">
                      {studentName.trim()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Program
                    </p>
                    <p className="mt-2 break-words text-base font-semibold text-slate-900 dark:text-white">
                      {program}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      Department and year
                    </p>
                    <p className="mt-2 break-words text-base font-semibold text-slate-900 dark:text-white">
                      {department} <span className="text-slate-400">·</span> {year}
                    </p>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-600 via-teal-600 to-indigo-700 p-5 text-white shadow-lg shadow-emerald-950/15">
                  <div
                    className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl"
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
                      Final CGPA
                    </p>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="text-5xl font-semibold leading-none tracking-tight tabular-nums sm:text-6xl">
                        {result}
                      </span>
                      <span className="text-sm font-medium text-white/80">/ 4.00</span>
                    </p>
                    <p className="mt-4 text-xs leading-5 text-white/80">
                      Weighted average across {resultRows.length} subjects and {totalCredits} credits
                    </p>
                  </div>
                </div>
              </div>

              {parseFloat(result) > 3 && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-200">
                  Congratulations on your outstanding result.
                </div>
              )}

              <section aria-labelledby="cgpa-subject-breakdown-title">
                <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h3
                      id="cgpa-subject-breakdown-title"
                      className="text-lg font-semibold text-slate-950 dark:text-white"
                    >
                      Subject breakdown
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Grades, grade points, and course credits used in this calculation.
                    </p>
                  </div>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {resultRows.length} subjects <span aria-hidden="true">·</span> {totalCredits} credits
                  </span>
                </div>
                <div className="max-h-[min(42vh,28rem)] overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                  <ResultTable rows={resultRows} compact />
                </div>
              </section>

              {downloadError && (
                <p
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
                  role="alert"
                >
                  {downloadError}
                </p>
              )}
            </div>

            <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                <span className="block">
                  Result calculated by ToolsTrek · Copyright © {COPYRIGHT_NAME}
                </span>
                <span className="block">{new Date().toLocaleDateString()}</span>
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={downloadResult}
                  disabled={isDownloading}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-wait disabled:opacity-60 dark:bg-emerald-500 dark:hover:bg-emerald-600"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {isDownloading ? "Preparing image…" : "Download result image"}
                </button>
              </div>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
