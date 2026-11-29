"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Check,
  CheckCircle2,
  Columns3,
  Copy,
  Download,
  FileText,
  GripVertical,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  Settings2,
  Sparkles,
  Tag,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { StudioCard, StudioStat, STUDIO_FIELD, STUDIO_LABEL } from "./StudioUI";

const STORAGE_KEY = "toolstrek_kanban_board_online_v1";
const THEMES = ["violet", "blue", "emerald", "amber", "rose"];
const SORT_OPTIONS = [
  { value: "manual", label: "Manual order" },
  { value: "priority", label: "Priority: urgent first" },
  { value: "dueDate", label: "Due date: soonest first" },
  { value: "title", label: "Title: A to Z" },
];
const PRIORITIES = {
  urgent: { label: "Urgent", rank: 0, badge: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300" },
  high: { label: "High", rank: 1, badge: "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/70 dark:bg-orange-950/40 dark:text-orange-300" },
  medium: { label: "Medium", rank: 2, badge: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-300" },
  low: { label: "Low", rank: 3, badge: "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300" },
};
const THEME_STYLES = {
  violet: { button: "bg-violet-600 hover:bg-violet-700", soft: "bg-violet-50 text-violet-800 dark:bg-violet-950/40 dark:text-violet-200", border: "#8b5cf6" },
  blue: { button: "bg-blue-600 hover:bg-blue-700", soft: "bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200", border: "#3b82f6" },
  emerald: { button: "bg-emerald-600 hover:bg-emerald-700", soft: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200", border: "#10b981" },
  amber: { button: "bg-amber-500 hover:bg-amber-600", soft: "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200", border: "#f59e0b" },
  rose: { button: "bg-rose-600 hover:bg-rose-700", soft: "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200", border: "#f43f5e" },
};
const COLUMN_COLORS = ["slate", "blue", "violet", "amber", "emerald", "rose"];
const COLUMN_COLOR_STYLES = {
  slate: { border: "#94a3b8", badge: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
  blue: { border: "#3b82f6", badge: "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300" },
  violet: { border: "#8b5cf6", badge: "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300" },
  amber: { border: "#f59e0b", badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" },
  emerald: { border: "#10b981", badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
  rose: { border: "#f43f5e", badge: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300" },
};

function createDefaultBoard() {
  return {
    version: 2,
    title: "Product Launch",
    theme: "violet",
    density: "compact",
    sortBy: "manual",
    showDescription: true,
    showTags: true,
    showDueDates: true,
    showAssignee: true,
    columns: [
      {
        id: "backlog",
        name: "Backlog",
        color: "slate",
        wipLimit: 6,
        isComplete: false,
        cards: [
          { id: "kb-card-1", title: "Interview five early users", description: "Collect feedback on the first-run experience and group recurring themes.", priority: "high", dueDate: "", owner: "Maya", tags: ["Research", "Product"] },
          { id: "kb-card-2", title: "Outline launch checklist", description: "List the final content, support, and release steps.", priority: "medium", dueDate: "", owner: "", tags: ["Planning"] },
        ],
      },
      {
        id: "in-progress",
        name: "In progress",
        color: "blue",
        wipLimit: 3,
        isComplete: false,
        cards: [
          { id: "kb-card-3", title: "Build onboarding checklist", description: "Make the first session clear and easy to finish.", priority: "urgent", dueDate: "", owner: "Alex", tags: ["Design", "Web"] },
          { id: "kb-card-4", title: "Draft launch announcement", description: "Write a short product story for the launch page and email.", priority: "medium", dueDate: "", owner: "Sam", tags: ["Content"] },
        ],
      },
      {
        id: "review",
        name: "Review",
        color: "amber",
        wipLimit: 2,
        isComplete: false,
        cards: [
          { id: "kb-card-5", title: "QA mobile checkout", description: "Check small-screen layout, form validation, and confirmation states.", priority: "high", dueDate: "", owner: "Jordan", tags: ["QA", "Mobile"] },
        ],
      },
      {
        id: "done",
        name: "Done",
        color: "emerald",
        wipLimit: 0,
        isComplete: true,
        cards: [
          { id: "kb-card-6", title: "Agree on launch goals", description: "Align the team on the primary success metrics.", priority: "low", dueDate: "", owner: "Maya", tags: ["Strategy"] },
        ],
      },
    ],
  };
}

function normalizeBoard(value) {
  if (!value || !Array.isArray(value.columns) || value.columns.length === 0) return null;
  const hasExplicitDensityPreference = Number(value.version) >= 2;
  const usedIds = new Set();
  const columns = value.columns.slice(0, 8).map((column, index) => {
    let id = typeof column?.id === "string" && column.id.trim() ? column.id : "column-" + (index + 1);
    if (usedIds.has(id)) id = "column-" + (index + 1);
    usedIds.add(id);
    const color = COLUMN_COLORS.includes(column?.color) ? column.color : "slate";
    const cards = Array.isArray(column?.cards) ? column.cards.slice(0, 500).flatMap((card, cardIndex) => {
      if (!card || typeof card.title !== "string" || !card.title.trim()) return [];
      return [{
        id: typeof card.id === "string" && card.id ? card.id : id + "-card-" + cardIndex,
        title: card.title.slice(0, 180),
        description: typeof card.description === "string" ? card.description.slice(0, 3000) : "",
        priority: PRIORITIES[card.priority] ? card.priority : "medium",
        dueDate: typeof card.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(card.dueDate) ? card.dueDate : "",
        owner: typeof card.owner === "string" ? card.owner.slice(0, 80) : "",
        tags: Array.isArray(card.tags) ? card.tags.filter((tag) => typeof tag === "string").slice(0, 12).map((tag) => tag.slice(0, 32)) : [],
      }];
    }) : [];
    return {
      id,
      name: typeof column?.name === "string" && column.name.trim() ? column.name.slice(0, 48) : "Column " + (index + 1),
      color,
      wipLimit: Math.max(0, Math.min(99, Number(column?.wipLimit) || 0)),
      isComplete: Boolean(column?.isComplete),
      cards,
    };
  });
  return {
    ...createDefaultBoard(),
    ...value,
    version: 2,
    title: typeof value.title === "string" && value.title.trim() ? value.title.slice(0, 80) : "My Kanban Board",
    theme: THEMES.includes(value.theme) ? value.theme : "violet",
    density: value.density === "comfortable" && hasExplicitDensityPreference ? "comfortable" : "compact",
    sortBy: SORT_OPTIONS.some((option) => option.value === value.sortBy) ? value.sortBy : "manual",
    showDescription: value.showDescription !== false,
    showTags: value.showTags !== false,
    showDueDates: value.showDueDates !== false,
    showAssignee: value.showAssignee !== false,
    columns,
  };
}

function createId(prefix = "card") {
  return prefix + "-" + (globalThis.crypto?.randomUUID?.() || Date.now() + "-" + Math.random().toString(36).slice(2, 9));
}

function localDateKey() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value + "T12:00:00");
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function markdownSafe(value) {
  return String(value || "").replace(/\r?\n/gu, " ").replace(/\|/gu, "\\|").trim();
}

function exportMarkdown(board) {
  const lines = ["# " + markdownSafe(board.title), "", "_Kanban board exported from ToolsTrek · " + new Date().toLocaleDateString() + "_", ""];
  for (const column of board.columns) {
    const limit = column.wipLimit > 0 ? " · WIP " + column.cards.length + "/" + column.wipLimit : "";
    lines.push("## " + markdownSafe(column.name) + " (" + column.cards.length + limit + ")");
    lines.push("");
    if (!column.cards.length) lines.push("_No cards in this column._");
    for (const card of column.cards) {
      const checked = column.isComplete ? "x" : " ";
      const priority = PRIORITIES[card.priority]?.label || "Medium";
      lines.push("- [" + checked + "] **" + markdownSafe(card.title) + "** — " + priority + " priority");
      if (card.description) lines.push("  " + markdownSafe(card.description));
      const details = [];
      if (card.owner) details.push("Owner: " + markdownSafe(card.owner));
      if (card.dueDate) details.push("Due: " + formatDate(card.dueDate));
      if (card.tags?.length) details.push("Tags: " + card.tags.map(markdownSafe).join(", "));
      if (details.length) lines.push("  " + details.join(" · "));
    }
    lines.push("");
  }
  return lines.join("\n").trimEnd() + "\n";
}

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className={STUDIO_LABEL}>{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">{hint}</span>}
    </label>
  );
}

function Toggle({ checked, onChange, label, detail }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{label}</span>{detail && <span className="mt-0.5 block text-xs leading-5 text-slate-500 dark:text-slate-400">{detail}</span>}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-purple-600" />
    </label>
  );
}

function newCardDraft(columnId) {
  return {
    id: "",
    columnId,
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
    owner: "",
    tagsText: "",
  };
}

function CardEditor({ draft, onChange, onClose, onSave }) {
  const [error, setError] = useState("");
  if (!draft) return null;
  const update = (key, value) => onChange((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    if (!draft.title.trim()) {
      setError("Add a short card title before saving.");
      return;
    }
    setError("");
    onSave();
  };
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="kanban-editor-title" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:rounded-3xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div><span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">{draft.id ? "Edit card" : "New card"}</span><h2 id="kanban-editor-title" className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{draft.id ? "Update task details" : "Add a task to your board"}</h2></div>
          <button type="button" onClick={onClose} aria-label="Close card editor" className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Card title"><input autoFocus className={STUDIO_FIELD} value={draft.title} onChange={(event) => update("title", event.target.value)} maxLength={180} placeholder="What needs to get done?" /></Field>
          <Field label="Description"><textarea className={STUDIO_FIELD + " min-h-24 resize-y"} value={draft.description} onChange={(event) => update("description", event.target.value)} maxLength={3000} placeholder="Add context, acceptance criteria, or helpful notes…" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Priority"><select className={STUDIO_FIELD} value={draft.priority} onChange={(event) => update("priority", event.target.value)}>{Object.entries(PRIORITIES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></Field>
            <Field label="Move to column"><select className={STUDIO_FIELD} value={draft.columnId} onChange={(event) => update("columnId", event.target.value)}>{draft.columns.map((column) => <option key={column.id} value={column.id}>{column.name}</option>)}</select></Field>
            <Field label="Due date"><input className={STUDIO_FIELD} type="date" value={draft.dueDate} onChange={(event) => update("dueDate", event.target.value)} /></Field>
            <Field label="Assignee"><input className={STUDIO_FIELD} value={draft.owner} onChange={(event) => update("owner", event.target.value)} maxLength={80} placeholder="Name (optional)" /></Field>
          </div>
          <Field label="Labels" hint="Separate labels with commas, such as Design, Sprint 2, QA."><input className={STUDIO_FIELD} value={draft.tagsText} onChange={(event) => update("tagsText", event.target.value)} placeholder="Design, Research" /></Field>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-purple-700"><Check className="h-4 w-4" />Save card</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function KanbanBoardOnline() {
  const [board, setBoard] = useState(createDefaultBoard);
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Loading board…");
  const [editor, setEditor] = useState(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [draggedCardId, setDraggedCardId] = useState("");
  const [dropTarget, setDropTarget] = useState("");
  const [notice, setNotice] = useState("");
  const importRef = useRef(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const storedBoard = normalizeBoard(JSON.parse(raw));
          if (storedBoard) setBoard(storedBoard);
        }
        setSaveStatus("Saved in this browser");
      } catch {
        setSaveStatus("Could not load the saved board");
      }
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return undefined;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
        setSaveStatus("Saved in this browser");
      } catch {
        setSaveStatus("Could not save · storage is full or blocked");
      }
    }, 160);
    return () => window.clearTimeout(timer);
  }, [board, hydrated]);

  useEffect(() => {
    if (!editor) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") setEditor(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [editor]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const synced = normalizeBoard(JSON.parse(event.newValue));
        if (synced && JSON.stringify(synced) !== JSON.stringify(board)) setBoard(synced);
      } catch {
        setNotice("A change from another tab could not be loaded.");
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [board]);

  const allCards = useMemo(() => board.columns.flatMap((column) => column.cards.map((card) => ({ ...card, columnId: column.id, isComplete: column.isComplete }))), [board.columns]);
  const today = localDateKey();
  const overdueCount = allCards.filter((card) => !card.isComplete && card.dueDate && card.dueDate < today).length;
  const completedCount = allCards.filter((card) => card.isComplete).length;
  const activeCount = allCards.length - completedCount;
  const completionRate = allCards.length ? Math.round((completedCount / allCards.length) * 100) : 0;
  const theme = THEME_STYLES[board.theme] || THEME_STYLES.violet;

  const updateBoard = (key, value) => setBoard((current) => ({ ...current, [key]: value }));
  const updateColumn = (columnId, patch) => setBoard((current) => ({
    ...current,
    columns: current.columns.map((column) => column.id === columnId ? { ...column, ...patch } : column),
  }));

  const openNewCard = (columnId) => setEditor({ ...newCardDraft(columnId), columns: board.columns });
  const openEditCard = (column, card) => setEditor({
    ...card,
    columnId: column.id,
    tagsText: (card.tags || []).join(", "),
    columns: board.columns,
  });

  const saveCard = () => {
    const cleanCard = {
      id: editor.id || createId(),
      title: editor.title.trim(),
      description: editor.description.trim(),
      priority: PRIORITIES[editor.priority] ? editor.priority : "medium",
      dueDate: editor.dueDate,
      owner: editor.owner.trim(),
      tags: editor.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 12).map((tag) => tag.slice(0, 32)),
    };
    setBoard((current) => {
      const target = current.columns.some((column) => column.id === editor.columnId) ? editor.columnId : current.columns[0]?.id;
      let found = Boolean(editor.id);
      const columns = current.columns.map((column) => ({
        ...column,
        cards: column.cards.filter((card) => {
          if (card.id === cleanCard.id) found = true;
          return card.id !== cleanCard.id;
        }),
      }));
      const destination = columns.find((column) => column.id === target);
      if (!destination) return current;
      if (!found) destination.cards = [...destination.cards, cleanCard];
      else destination.cards = [...destination.cards, cleanCard];
      return { ...current, columns };
    });
    setEditor(null);
    setNotice(editor.id ? "Card updated" : "Card added");
    window.setTimeout(() => setNotice(""), 1800);
  };

  const deleteCard = (cardId) => {
    setBoard((current) => ({ ...current, columns: current.columns.map((column) => ({ ...column, cards: column.cards.filter((card) => card.id !== cardId) })) }));
    setNotice("Card deleted");
    window.setTimeout(() => setNotice(""), 1800);
  };

  const moveCard = (cardId, targetColumnId, targetCardId = "") => {
    setBoard((current) => {
      let moving = null;
      const columns = current.columns.map((column) => ({
        ...column,
        cards: column.cards.filter((card) => {
          if (card.id === cardId) moving = card;
          return card.id !== cardId;
        }),
      }));
      const target = columns.find((column) => column.id === targetColumnId);
      if (!moving || !target) return current;
      const index = targetCardId ? target.cards.findIndex((card) => card.id === targetCardId) : -1;
      if (index >= 0) target.cards.splice(index, 0, moving);
      else target.cards.push(moving);
      return { ...current, columns };
    });
  };

  const handleDrop = (event, targetColumnId, targetCardId = "") => {
    event.preventDefault();
    event.stopPropagation();
    const cardId = event.dataTransfer.getData("text/plain") || draggedCardId;
    if (cardId) moveCard(cardId, targetColumnId, targetCardId);
    setDraggedCardId("");
    setDropTarget("");
  };

  const onDragOver = (event, targetId) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropTarget(targetId);
  };

  const copyMarkdown = async () => {
    const markdown = exportMarkdown(board);
    try {
      await navigator.clipboard.writeText(markdown);
      setNotice("Markdown copied");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = markdown;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setNotice(copied ? "Markdown copied" : "Clipboard access is unavailable");
    }
    window.setTimeout(() => setNotice(""), 2200);
  };

  const downloadFile = (filename, contents, type) => {
    const blobUrl = URL.createObjectURL(new Blob([contents], { type }));
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  };

  const importBoard = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const value = JSON.parse(await file.text());
      const imported = normalizeBoard(value);
      if (!imported) throw new Error("The file does not contain a Kanban board.");
      setBoard(imported);
      setNotice("Board backup imported");
    } catch (error) {
      setNotice(error instanceof SyntaxError ? "That file is not valid JSON." : error.message || "Could not import this board.");
    }
    event.target.value = "";
    window.setTimeout(() => setNotice(""), 3000);
  };

  const resetBoard = () => {
    if (typeof window !== "undefined" && !window.confirm("Reset this board to the starter example? Your current board will be replaced.")) return;
    setBoard(createDefaultBoard());
    setNotice("Starter board restored");
    window.setTimeout(() => setNotice(""), 2200);
  };

  const addColumn = () => {
    if (board.columns.length >= 8) {
      setNotice("A board can have up to 8 columns.");
      window.setTimeout(() => setNotice(""), 2200);
      return;
    }
    setBoard((current) => ({ ...current, columns: [...current.columns, { id: createId("column"), name: "New column", color: "violet", wipLimit: 0, isComplete: false, cards: [] }] }));
  };

  const reorderColumn = (columnId, direction) => {
    setBoard((current) => {
      const columns = [...current.columns];
      const index = columns.findIndex((column) => column.id === columnId);
      const targetIndex = index + direction;
      if (index < 0 || targetIndex < 0 || targetIndex >= columns.length) return current;
      [columns[index], columns[targetIndex]] = [columns[targetIndex], columns[index]];
      return { ...current, columns };
    });
  };

  const removeColumn = (columnId) => {
    setBoard((current) => {
      if (current.columns.length <= 1) return current;
      const removed = current.columns.find((column) => column.id === columnId);
      const columns = current.columns.filter((column) => column.id !== columnId).map((column) => ({ ...column, cards: [...column.cards] }));
      if (removed?.cards.length) columns[0].cards = [...columns[0].cards, ...removed.cards];
      return { ...current, columns };
    });
    setNotice("Column removed; its cards moved to the first column.");
    window.setTimeout(() => setNotice(""), 2600);
  };

  const editorProps = editor ? {
    ...editor,
    onChange: (updater) => setEditor((current) => typeof updater === "function" ? updater(current) : updater),
    onClose: () => setEditor(null),
    onSave: saveCard,
  } : null;

  const statusMatches = (card, column) => {
    if (statusFilter === "open" && column.isComplete) return false;
    if (statusFilter === "done" && !column.isComplete) return false;
    if (statusFilter === "overdue" && (column.isComplete || !card.dueDate || card.dueDate >= today)) return false;
    return true;
  };
  const filterCards = (cards, column) => {
    const query = search.trim().toLowerCase();
    return cards.filter((card) => {
      const matchesQuery = !query || [card.title, card.description, card.owner, ...(card.tags || [])].join(" ").toLowerCase().includes(query);
      return matchesQuery && (priorityFilter === "all" || card.priority === priorityFilter) && statusMatches(card, column);
    });
  };

  return (
    <StudioPage
      title="Kanban Board Online"
      description="A private, customizable Kanban board for planning work and moving tasks forward. Drag cards between columns, set work-in-progress limits, track priorities and due dates, and export your board as Markdown. Your board is saved in this browser."
      category="Productivity"
      href="/tools/kanban-board-online"
      icon={Columns3}
      badge="Private Workflow Board"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label="Total cards" value={allCards.length} icon={LayoutGrid} />
        <StudioStat label="In progress" value={activeCount} icon={ArrowRight} />
        <StudioStat label="Completed" value={completedCount} icon={CheckCircle2} />
        <StudioStat label="Overdue" value={overdueCount} icon={CalendarDays} />
      </div>

      <StudioCard>
        <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-br from-purple-50 via-white to-indigo-50 p-5 dark:border-slate-800 dark:from-slate-900 dark:via-purple-950/15 dark:to-slate-950 sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
            <div className="min-w-0">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-purple-700 dark:border-purple-800 dark:bg-slate-900/70 dark:text-purple-300"><Sparkles className="h-3.5 w-3.5" />Workflow dashboard</div>
              <h2 className="break-words text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">{board.title}</h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5"><span className={"h-2 w-2 rounded-full " + (saveStatus.includes("Saved") ? "bg-emerald-500" : saveStatus.includes("Loading") ? "bg-amber-400" : "bg-rose-500")} />{saveStatus}</span>
                <span>{completionRate}% complete</span>
                <span>{board.columns.length} columns · WIP-aware</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copyMarkdown} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-purple-300"><Copy className="h-4 w-4" /><span>Copy Markdown</span></button>
              <button type="button" onClick={() => downloadFile("kanban-board.md", exportMarkdown(board), "text/markdown;charset=utf-8")} className={"inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition " + theme.button}><Download className="h-4 w-4" /><span>Export .md</span></button>
              <button type="button" onClick={() => downloadFile("kanban-board.json", JSON.stringify(board, null, 2), "application/json;charset=utf-8")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-purple-300"><FileText className="h-4 w-4" /><span>Backup JSON</span></button>
            </div>
          </div>
          {notice && <p role="status" className="relative mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-slate-900/80 dark:text-emerald-300"><Check className="h-3.5 w-3.5" />{notice}</p>}
        </div>

        <div className="p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
              <label className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search board cards" placeholder="Search titles, notes, owners, or labels…" className={STUDIO_FIELD + " pl-9"} />
              </label>
              <select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className={STUDIO_FIELD + " sm:w-40"}>
                <option value="all">All priorities</option>{Object.entries(PRIORITIES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
              </select>
              <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={STUDIO_FIELD + " sm:w-40"}>
                <option value="all">All statuses</option><option value="open">Open cards</option><option value="overdue">Overdue only</option><option value="done">Completed only</option>
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => openNewCard(board.columns[0]?.id)} disabled={!board.columns.length} className={"inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition disabled:opacity-50 " + theme.button}><Plus className="h-4 w-4" />New card</button>
              <button type="button" onClick={() => importRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-purple-300 hover:text-purple-700 dark:border-slate-700 dark:text-slate-200 dark:hover:text-purple-300"><Download className="h-4 w-4 rotate-180" />Import JSON</button>
              <input ref={importRef} type="file" accept=".json,application/json" onChange={importBoard} className="hidden" aria-label="Import board JSON backup" />
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"><span className={"inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 " + theme.soft}><GripVertical className="h-3.5 w-3.5" />Drag cards to another column</span><span>On touch screens, use the Move selector on each card.</span></div>
            <details className="relative">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-purple-300 dark:border-slate-700 dark:text-slate-200"><Settings2 className="h-4 w-4" />Board settings</summary>
              <div className="absolute right-0 z-30 mt-2 w-[min(90vw,780px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-5">
                <div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="font-bold text-slate-900 dark:text-white">Customize your workspace</h3><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Changes save automatically in this browser.</p></div><button type="button" onClick={resetBoard} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/30 dark:hover:text-rose-300"><RotateCcw className="h-3.5 w-3.5" />Reset board</button></div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Board name"><input className={STUDIO_FIELD} value={board.title} onChange={(event) => updateBoard("title", event.target.value.slice(0, 80))} maxLength={80} /></Field>
                  <Field label="Accent theme"><select className={STUDIO_FIELD} value={board.theme} onChange={(event) => updateBoard("theme", event.target.value)}>{THEMES.map((item) => <option key={item} value={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</option>)}</select></Field>
                  <Field label="Card density"><select className={STUDIO_FIELD} value={board.density} onChange={(event) => updateBoard("density", event.target.value)}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></Field>
                  <Field label="Card sorting"><select className={STUDIO_FIELD} value={board.sortBy} onChange={(event) => updateBoard("sortBy", event.target.value)}>{SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>
                  <Toggle checked={board.showDescription} onChange={(value) => updateBoard("showDescription", value)} label="Show descriptions" />
                  <Toggle checked={board.showTags} onChange={(value) => updateBoard("showTags", value)} label="Show labels" />
                  <Toggle checked={board.showDueDates} onChange={(value) => updateBoard("showDueDates", value)} label="Show due dates" />
                  <Toggle checked={board.showAssignee} onChange={(value) => updateBoard("showAssignee", value)} label="Show assignees" />
                </div>
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h4 className="text-sm font-bold text-slate-900 dark:text-white">Workflow columns</h4><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">A WIP limit of 0 means no limit. Columns can be reordered; removing one moves its cards to the first column.</p></div><button type="button" onClick={addColumn} disabled={board.columns.length >= 8} className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-2 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:opacity-50 dark:border-purple-900 dark:text-purple-300 dark:hover:bg-purple-950/30"><Plus className="h-3.5 w-3.5" />Add column</button></div>
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {board.columns.map((column, index) => (
                      <div key={column.id} className="grid grid-cols-2 items-center gap-2 rounded-xl border border-slate-200 p-2.5 dark:border-slate-700 sm:grid-cols-[minmax(130px,1fr)_100px_115px_auto]">
                        <input aria-label={"Column " + (index + 1) + " name"} className={STUDIO_FIELD + " col-span-2 sm:col-span-1"} value={column.name} onChange={(event) => updateColumn(column.id, { name: event.target.value.slice(0, 48) })} maxLength={48} />
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"><span>WIP</span><input aria-label={column.name + " WIP limit"} type="number" min="0" max="99" value={column.wipLimit} onChange={(event) => updateColumn(column.id, { wipLimit: Math.max(0, Math.min(99, Number(event.target.value) || 0)) })} className={STUDIO_FIELD + " px-2"} /></label>
                        <select aria-label={column.name + " color"} className={STUDIO_FIELD + " px-2"} value={column.color} onChange={(event) => updateColumn(column.id, { color: event.target.value })}>{COLUMN_COLORS.map((color) => <option key={color} value={color}>{color.charAt(0).toUpperCase() + color.slice(1)}</option>)}</select>
                        <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:justify-end">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"><input type="checkbox" checked={column.isComplete} onChange={(event) => updateColumn(column.id, { isComplete: event.target.checked })} className="h-4 w-4 accent-emerald-600" />Done lane</label>
                          <button type="button" disabled={index === 0} onClick={() => reorderColumn(column.id, -1)} aria-label={"Move " + column.name + " earlier"} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"><ArrowUp className="h-4 w-4" /></button>
                          <button type="button" disabled={index === board.columns.length - 1} onClick={() => reorderColumn(column.id, 1)} aria-label={"Move " + column.name + " later"} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"><ArrowDown className="h-4 w-4" /></button>
                          <button type="button" disabled={board.columns.length <= 1} onClick={() => removeColumn(column.id)} aria-label={"Remove " + column.name} className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/30"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Your board is stored locally. Export a JSON backup to move it to another device.</p>
                  <button type="button" onClick={() => downloadFile("kanban-board.json", JSON.stringify(board, null, 2), "application/json;charset=utf-8")} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-purple-700 hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-950/30"><Download className="h-3.5 w-3.5" />Download backup</button>
                </div>
              </div>
            </details>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
            {board.columns.map((column) => {
              const colorStyle = COLUMN_COLOR_STYLES[column.color] || COLUMN_COLOR_STYLES.slate;
              const overLimit = column.wipLimit > 0 && column.cards.length > column.wipLimit;
              const atLimit = column.wipLimit > 0 && column.cards.length === column.wipLimit;
              let cards = filterCards(column.cards, column);
              if (board.sortBy === "priority") cards = [...cards].sort((a, b) => PRIORITIES[a.priority].rank - PRIORITIES[b.priority].rank);
              if (board.sortBy === "dueDate") cards = [...cards].sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
              if (board.sortBy === "title") cards = [...cards].sort((a, b) => a.title.localeCompare(b.title));
              const targetId = "column:" + column.id;
              return (
                <section key={column.id} aria-label={column.name + " column"} onDragOver={(event) => onDragOver(event, targetId)} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget(""); }} onDrop={(event) => handleDrop(event, column.id)} className={"min-w-0 rounded-2xl border bg-slate-50/80 p-3 transition dark:bg-slate-950/50 sm:p-3.5 " + (dropTarget === targetId ? "border-purple-400 ring-2 ring-purple-200 dark:ring-purple-900" : "border-slate-200 dark:border-slate-800")}>
                  <div className="mb-3 border-t-4 px-1 pt-3" style={{ borderColor: colorStyle.border }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0"><h3 className="break-words text-sm font-extrabold text-slate-900 dark:text-white">{column.name}</h3><p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">{column.cards.length} {column.cards.length === 1 ? "card" : "cards"}{column.isComplete ? " · complete" : ""}</p></div>
                      <span className={"shrink-0 rounded-lg px-2 py-1 text-[11px] font-extrabold tabular-nums " + (overLimit ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200" : atLimit ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200" : colorStyle.badge)}>
                        {column.wipLimit > 0 ? column.cards.length + "/" + column.wipLimit : column.cards.length + " · ∞"}
                      </span>
                    </div>
                    {(overLimit || atLimit) && <p role={overLimit ? "alert" : "status"} className={"mt-2 flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-bold " + (overLimit ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300" : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300")}><AlertTriangle className="h-3.5 w-3.5 shrink-0" />{overLimit ? "Over WIP limit by " + (column.cards.length - column.wipLimit) : "At the WIP limit"}</p>}
                  </div>

                  <div className={"space-y-2.5 overflow-y-auto pr-1 " + (board.density === "compact" ? "max-h-none xl:max-h-[30rem]" : "max-h-none xl:max-h-[34rem]")}>
                    {cards.map((card) => {
                      const priority = PRIORITIES[card.priority] || PRIORITIES.medium;
                      const overdue = !column.isComplete && card.dueDate && card.dueDate < today;
                      return (
                        <article key={card.id} draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", card.id); setDraggedCardId(card.id); }} onDragEnd={() => { setDraggedCardId(""); setDropTarget(""); }} onDragOver={(event) => { event.stopPropagation(); onDragOver(event, "card:" + card.id); }} onDrop={(event) => handleDrop(event, column.id, card.id)} className={"group rounded-xl border border-slate-200 bg-white shadow-xs transition hover:border-slate-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600 " + (board.density === "compact" ? "p-2.5" : "p-3.5") + (draggedCardId === card.id ? " opacity-40" : "") + (dropTarget === "card:" + card.id ? " ring-2 ring-purple-300 dark:ring-purple-800" : "")}>
                          <div className="flex items-start justify-between gap-2">
                            <button type="button" onClick={() => openEditCard(column, card)} className="min-w-0 flex-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500">
                              <span className="block break-words text-[13px] font-semibold leading-5 text-slate-900 dark:text-white">{card.title}</span>
                            </button>
                            <div className="flex shrink-0 items-center gap-1">
                              <span className={"rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide " + priority.badge}>{priority.label}</span>
                              <button type="button" onClick={() => deleteCard(card.id)} aria-label={"Delete " + card.title} className="rounded-md p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-950/40"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                          </div>
                          {board.showDescription && card.description && <p className="mt-1.5 line-clamp-2 whitespace-pre-wrap break-words text-xs leading-[1.15rem] text-slate-500 dark:text-slate-400">{card.description}</p>}
                          {(board.showDueDates && card.dueDate || board.showAssignee && card.owner) && <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium">
                            {board.showDueDates && card.dueDate && <span className={"inline-flex items-center gap-1 " + (overdue ? "text-rose-600 dark:text-rose-300" : "text-slate-500 dark:text-slate-400")}><CalendarDays className="h-3 w-3" />{formatDate(card.dueDate)}{overdue ? " · overdue" : ""}</span>}
                            {board.showAssignee && card.owner && <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400"><UserRound className="h-3 w-3" />{card.owner}</span>}
                          </div>}
                          <div className="mt-2 flex min-w-0 items-center justify-between gap-2">
                            {board.showTags && card.tags?.length > 0
                              ? <div className="flex min-w-0 flex-wrap gap-1">{card.tags.slice(0, 3).map((tag) => <span key={tag} className="max-w-24 truncate rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">{tag}</span>)}{card.tags.length > 3 && <span className="px-1 py-0.5 text-[10px] font-medium text-slate-400">+{card.tags.length - 3}</span>}</div>
                              : <span />}
                            <label className="ml-auto inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-400">
                              <span className="hidden sm:inline">Move to</span>
                              <select aria-label={"Move " + card.title + " to column"} value={column.id} onChange={(event) => moveCard(card.id, event.target.value)} className="max-w-28 cursor-pointer rounded-md border border-transparent bg-transparent px-1 py-1 text-[11px] font-semibold text-slate-500 outline-none hover:border-slate-200 focus:border-purple-400 dark:text-slate-400 dark:hover:border-slate-700">
                                {board.columns.map((target) => <option key={target.id} value={target.id}>{target.name}</option>)}
                              </select>
                            </label>
                          </div>
                        </article>
                      );
                    })}
                    {!cards.length && <div className={"flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed px-3 text-center " + (dropTarget === targetId ? "border-purple-400 bg-purple-50/70 dark:bg-purple-950/20" : "border-slate-300 dark:border-slate-700")}><Columns3 className="mb-2 h-5 w-5 text-slate-300 dark:text-slate-600" /><p className="text-xs font-semibold text-slate-400">{column.cards.length ? "No cards match these filters" : "Drop a card here or add one"}</p></div>}
                  </div>
                  <button type="button" onClick={() => openNewCard(column.id)} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-xs font-bold text-slate-500 transition hover:border-purple-400 hover:bg-purple-50/60 hover:text-purple-700 dark:border-slate-700 dark:hover:bg-purple-950/20 dark:hover:text-purple-300"><Plus className="h-4 w-4" />Add card</button>
                </section>
              );
            })}
            {board.columns.length < 8 && <button type="button" onClick={addColumn} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 text-sm font-bold text-slate-500 transition hover:border-purple-400 hover:bg-purple-50/50 hover:text-purple-700 dark:border-slate-700 dark:hover:bg-purple-950/20 dark:hover:text-purple-300"><Plus className="h-5 w-5" />Add workflow column</button>}
          </div>
        </div>
      </StudioCard>

      <StudioCard className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-purple-100 p-2 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Sparkles className="h-5 w-5" /></div>
          <div><h2 className="font-bold text-slate-900 dark:text-white">A calm, private workflow</h2><p className="mt-1 max-w-4xl text-sm leading-6 text-slate-600 dark:text-slate-300">Work-in-progress limits flag overloaded lanes while still allowing you to move cards when needed. Your board is stored in this browser only. Export Markdown for a readable project snapshot or use a JSON backup to move the board to another device.</p></div>
        </div>
      </StudioCard>

      {editor && <CardEditor draft={editorProps} onChange={editorProps.onChange} onClose={editorProps.onClose} onSave={editorProps.onSave} />}
    </StudioPage>
  );
}
