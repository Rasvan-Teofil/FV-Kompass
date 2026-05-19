import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import {
  ArrowLeft,
  ArrowRight,
  Clipboard,
  ClipboardCheck,
  Download,
  FileJson,
  FileText,
  Home,
  Import,
  Plus,
  RefreshCcw,
  Save,
  Upload,
} from "lucide-react";
import "./styles.css";

const STORAGE_KEY = "forschungsverstaendnis-kompass-state-v1";

const frameworkElements = [
  {
    id: "1",
    nav: "1",
    path: "/1-realwelt-problemstellung",
    title: "Realwelt-Problemstellung",
    shortTitle: "Realweltproblem",
    type: "Zustand",
    level: "Phänomenebene",
    statusLabel: "Ausgangspunkt",
    definition:
      "Konkrete, beobachtbare Problemstellung in einem praktischen Kontext, bevor sie wissenschaftlich abstrahiert wird.",
    questions: [
      "Welches reale Problem ist beobachtbar und für wen ist es relevant?",
      "Welche Folgen entstehen, wenn das Problem nicht bearbeitet wird?",
      "Welche Evidenz oder Erfahrung zeigt, dass es sich nicht nur um eine Lösungsidee handelt?",
      "Welche Grenzen des konkreten Kontextes sind für die spätere Abstraktion wichtig?",
    ],
    fields: [
      { key: "context", label: "Kontext und Betroffene" },
      { key: "problem", label: "Problemkern in der Realwelt" },
      { key: "evidence", label: "Beobachtungen, Daten oder Beispiele" },
      { key: "boundaries", label: "Abgrenzung und Nicht-Ziele" },
    ],
    prompts: [
      "Realweltproblem präzisieren",
      "Relevanz begründen",
      "Problem von Lösungsidee trennen",
    ],
  },
  {
    id: "A",
    nav: "A",
    path: "/a-abstraktion",
    title: "Abstraktion / Reichweitenerhöhung",
    shortTitle: "Abstraktion",
    type: "Prozess",
    level: "Übergang",
    statusLabel: "Transfer nach oben",
    definition:
      "Übersetzung des realweltlichen Problems in allgemeinere Begriffe, Prinzipien und übertragbare Zusammenhänge.",
    questions: [
      "Welche Begriffe tragen den Problemkern unabhängig vom Einzelfall?",
      "Welche Annahmen werden beim Abstrahieren getroffen?",
      "Wie weit soll die Reichweite erhöht werden, ohne den empirischen Bezug zu verlieren?",
      "Welche alternativen theoretischen Lesarten sind möglich?",
    ],
    fields: [
      { key: "coreTerms", label: "Zentrale Begriffe und Konstrukte" },
      { key: "abstractionLogic", label: "Abstraktionslogik" },
      { key: "scope", label: "Reichweite und Geltungsbereich" },
      { key: "assumptions", label: "Annahmen und Risiken" },
    ],
    prompts: [
      "Aus Realweltproblem abstrahieren",
      "zentrale Begriffe extrahieren",
      "Reichweite erhöhen",
    ],
  },
  {
    id: "2",
    nav: "2",
    path: "/2-prinzip-problemstellung",
    title: "Prinzip-Problemstellung",
    shortTitle: "Prinzipproblem",
    type: "Zustand",
    level: "Prinzipienebene",
    statusLabel: "Wissenschaftlicher Fokus",
    definition:
      "Abstrahierte, wissenschaftlich anschlussfähige Problemstellung, die über den Ursprungskontext hinaus tragfähig ist.",
    questions: [
      "Wie lautet das Problem als Prinzip- oder Theorieproblem?",
      "Warum ist es für die Forschung relevant und nicht nur praktisch interessant?",
      "Welche Spannung, Unklarheit oder Erklärungslücke trägt das Vorhaben?",
      "Welche Begriffe müssen präzisiert werden, damit die Problemstellung forschbar wird?",
    ],
    fields: [
      { key: "principleProblem", label: "Formulierung der Prinzip-Problemstellung" },
      { key: "scientificRelevance", label: "Wissenschaftliche Relevanz" },
      { key: "researchTension", label: "Forschungsspannung" },
      { key: "concepts", label: "Begriffsdefinitionen" },
    ],
    prompts: [
      "Prinzip-Problemstellung formulieren",
      "wissenschaftliche Relevanz prüfen",
      "Forschungsspannung herausarbeiten",
    ],
  },
  {
    id: "B",
    nav: "B",
    path: "/b-sekundaerforschung",
    title: "Sekundärforschung",
    shortTitle: "Literaturarbeit",
    type: "Prozess",
    level: "Prinzipienebene",
    statusLabel: "Stand erschließen",
    definition:
      "Systematische Erschließung, Strukturierung und Bewertung vorhandener Forschung zur Prinzip-Problemstellung.",
    questions: [
      "Welche Suchbegriffe und Literaturfelder ergeben sich aus der Prinzip-Problemstellung?",
      "Welche Diskurse, Theorien oder Schulen müssen unterschieden werden?",
      "Wo entstehen erste Hinweise auf Lücken, Widersprüche oder Sättigung?",
      "Welche Grenzen der Sekundärforschung bleiben sichtbar?",
    ],
    fields: [
      { key: "searchTerms", label: "Suchbegriffe und Synonyme" },
      { key: "literatureFields", label: "Literaturfelder und Debatten" },
      { key: "screeningLogic", label: "Auswahl- und Strukturierungslogik" },
      { key: "emergingGaps", label: "Vorbereitete Forschungslücken" },
    ],
    prompts: [
      "Suchbegriffe ableiten",
      "Literaturfelder identifizieren",
      "Forschungslücken vorbereiten",
    ],
  },
  {
    id: "3",
    nav: "3",
    path: "/3-stand-der-forschung",
    title: "Stand der Forschung",
    shortTitle: "Forschungsstand",
    type: "Zustand",
    level: "Prinzipienebene",
    statusLabel: "Theoretische Landkarte",
    definition:
      "Verdichteter Überblick über bestehendes Wissen, Debatten, Grenzen und die relevante Forschungslücke.",
    questions: [
      "Welche Erkenntnisse gelten als gut belegt?",
      "Welche Debatten oder Widersprüche strukturieren das Feld?",
      "Welche Forschungslücke bleibt nach der Literaturarbeit begründet offen?",
      "Welche Lücke kann durch die kumulative Dissertation sinnvoll adressiert werden?",
    ],
    fields: [
      { key: "establishedFindings", label: "Gesicherte Erkenntnisse" },
      { key: "debates", label: "Debatten und Widersprüche" },
      { key: "researchGap", label: "Forschungslücke" },
      { key: "dissertationFit", label: "Anschlussfähigkeit für die Dissertation" },
    ],
    prompts: [
      "Forschungsstand zusammenfassen",
      "Debatten strukturieren",
      "Forschungslücke formulieren",
    ],
  },
  {
    id: "C",
    nav: "C",
    path: "/c-primaerforschung-dissertation",
    title: "Primärforschung / kumulative Dissertation",
    shortTitle: "Dissertation",
    type: "Prozess",
    level: "Prinzipienebene",
    statusLabel: "Paper-Architektur",
    definition:
      "Forschungsprozess zwischen Forschungsstand und saturierter Erkenntnis. Hier wird die kumulative Dissertation mit mindestens fünf Papern verortet.",
    questions: [
      "Welche Paper beantworten welche Teile der Forschungslücke?",
      "Wie ergänzen sich Methoden, Materialien und Erkenntnisbeiträge?",
      "Wo entstehen Dopplungen, blinde Flecken oder unverbundene Beiträge?",
      "Wie trägt jedes Paper zur Gesamtargumentation der Dissertation bei?",
    ],
    fields: [
      { key: "researchProgram", label: "Forschungsprogramm und Logik" },
      { key: "paperSequence", label: "Reihenfolge und Abhängigkeiten der Paper" },
      { key: "methodMix", label: "Methodenmix und Materialzugang" },
      { key: "thread", label: "Roter Faden zwischen den Papern" },
    ],
    prompts: [
      "Paper-Architektur entwickeln",
      "fünf Paper sinnvoll aufteilen",
      "Dopplungen erkennen",
      "Lücken identifizieren",
      "roten Faden formulieren",
    ],
  },
  {
    id: "4",
    nav: "4",
    path: "/4-saturierte-erkenntnis",
    title: "Saturierte Erkenntnis",
    shortTitle: "Gesamterkenntnis",
    type: "Zustand",
    level: "Prinzipienebene",
    statusLabel: "Verdichtung",
    definition:
      "In sich stimmige, durch Primär- und Sekundärforschung getragene Gesamterkenntnis mit theoretischem und empirischem Beitrag.",
    questions: [
      "Welche zentrale Erkenntnis trägt die Dissertation insgesamt?",
      "Welcher theoretische Beitrag entsteht aus der Arbeit?",
      "Welcher empirische oder methodische Beitrag entsteht?",
      "Welche Grenzen bleiben trotz Sättigung bestehen?",
    ],
    fields: [
      { key: "overallInsight", label: "Zentrale Gesamterkenntnis" },
      { key: "theoreticalContribution", label: "Theoretischer Beitrag" },
      { key: "empiricalContribution", label: "Empirischer oder methodischer Beitrag" },
      { key: "limitations", label: "Grenzen und verbleibende Unsicherheiten" },
    ],
    prompts: [
      "Gesamterkenntnis formulieren",
      "theoretischen Beitrag formulieren",
      "empirischen Beitrag formulieren",
      "Grenzen benennen",
    ],
  },
  {
    id: "D",
    nav: "D",
    path: "/d-transfer",
    title: "Transfer / Impulsgebung",
    shortTitle: "Transfer",
    type: "Prozess",
    level: "Übergang",
    statusLabel: "Transfer nach unten",
    definition:
      "Übersetzung der saturierten Erkenntnis in Impulse, Artefakte oder Orientierungen für die Realwelt.",
    questions: [
      "Welche Teile der Erkenntnis sind für Praxisakteure anschlussfähig?",
      "Welche Zielgruppen benötigen welche Form des Transfers?",
      "Welches Artefakt, Modell oder Handlungsschema könnte den Transfer leisten?",
      "Was darf beim Transfer nicht überbehauptet werden?",
    ],
    fields: [
      { key: "transferPotentials", label: "Transferpotenziale" },
      { key: "targetGroups", label: "Zielgruppen" },
      { key: "artifact", label: "Transferartefakt oder Impuls" },
      { key: "translationLimits", label: "Grenzen der Übertragung" },
    ],
    prompts: [
      "Transferpotenziale identifizieren",
      "Transferartefakt vorschlagen",
      "Zielgruppen bestimmen",
    ],
  },
  {
    id: "5",
    nav: "5",
    path: "/5-realwelt-problemloesung",
    title: "Realwelt-Problemlösung",
    shortTitle: "Problemlösung",
    type: "Zustand",
    level: "Phänomenebene",
    statusLabel: "Praktische Wirkung",
    definition:
      "Reflektierte Rückbindung der Forschung an die ursprüngliche Problemstellung, inklusive praktischer Implikationen und Grenzen.",
    questions: [
      "Welchen Beitrag leistet die Forschung zur ursprünglichen Realwelt-Problemstellung?",
      "Welche praktischen Implikationen sind belastbar ableitbar?",
      "Welche Umsetzungsvoraussetzungen oder Nebenfolgen sind zu beachten?",
      "Welche Grenzen der Problemlösung bleiben offen?",
    ],
    fields: [
      { key: "problemContribution", label: "Beitrag zum ursprünglichen Problem" },
      { key: "practicalImplications", label: "Praktische Implikationen" },
      { key: "conditions", label: "Voraussetzungen und Nebenfolgen" },
      { key: "solutionLimits", label: "Grenzen der Problemlösung" },
    ],
    prompts: [
      "Beitrag zur ursprünglichen Problemstellung formulieren",
      "praktische Implikationen formulieren",
      "Grenzen der Problemlösung reflektieren",
    ],
  },
];

const navItems = [
  { label: "Start", path: "/" },
  ...frameworkElements.map((element) => ({ label: element.nav, path: element.path })),
  { label: "Übersicht", path: "/uebersicht" },
];

const elementById = Object.fromEntries(frameworkElements.map((element) => [element.id, element]));
const routeByPath = Object.fromEntries(frameworkElements.map((element) => [element.path, element.id]));
const processOrder = frameworkElements.map((element) => element.id);

const paperFields = [
  { key: "title", label: "Titel" },
  { key: "focus", label: "Fokus" },
  { key: "researchQuestion", label: "Forschungsfrage" },
  { key: "literatureRelation", label: "Bezug zum Stand der Forschung" },
  { key: "method", label: "Methode" },
  { key: "material", label: "Material" },
  { key: "contribution", label: "Erkenntnisbeitrag" },
  { key: "argumentationContribution", label: "Beitrag zur Gesamtargumentation" },
];

const paperStatuses = ["Idee", "Geplant", "In Arbeit", "Eingereicht", "Angenommen", "Publiziert", "Zurückstellen"];

function createPaper(index) {
  return {
    id: `paper-${index + 1}`,
    title: "",
    focus: "",
    researchQuestion: "",
    literatureRelation: "",
    method: "",
    material: "",
    contribution: "",
    argumentationContribution: "",
    status: "Idee",
    tags: [],
  };
}

function createElementState(element) {
  return {
    fields: Object.fromEntries(element.fields.map((field) => [field.key, ""])),
    notes: "",
    result: "",
    clarity: 1,
    tags: [],
    nextStep: "",
  };
}

function createInitialState() {
  return {
    version: 1,
    elements: Object.fromEntries(frameworkElements.map((element) => [element.id, createElementState(element)])),
    dissertation: {
      theme: "",
      researchQuestion: "",
      argumentation: "",
      papers: Array.from({ length: 5 }, (_, index) => createPaper(index)),
    },
    overviewNotes: {
      gaps: "",
      duplications: "",
    },
  };
}

function ensureStateShape(rawState) {
  const base = createInitialState();
  if (!rawState || typeof rawState !== "object") {
    return base;
  }

  const next = {
    ...base,
    ...rawState,
    elements: { ...base.elements },
    dissertation: {
      ...base.dissertation,
      ...(rawState.dissertation && typeof rawState.dissertation === "object" ? rawState.dissertation : {}),
    },
    overviewNotes: {
      ...base.overviewNotes,
      ...(rawState.overviewNotes && typeof rawState.overviewNotes === "object" ? rawState.overviewNotes : {}),
    },
  };

  for (const element of frameworkElements) {
    const incoming = rawState.elements?.[element.id];
    const baseElement = base.elements[element.id];
    next.elements[element.id] = {
      ...baseElement,
      ...(incoming && typeof incoming === "object" ? incoming : {}),
      fields: {
        ...baseElement.fields,
        ...(incoming?.fields && typeof incoming.fields === "object" ? incoming.fields : {}),
      },
      tags: Array.isArray(incoming?.tags) ? incoming.tags : baseElement.tags,
    };
  }

  const papers = Array.isArray(next.dissertation.papers) ? next.dissertation.papers : [];
  const normalizedPapers = papers.map((paper, index) => ({
    ...createPaper(index),
    ...(paper && typeof paper === "object" ? paper : {}),
    id: paper?.id || `paper-${index + 1}`,
    tags: Array.isArray(paper?.tags) ? paper.tags : [],
  }));
  while (normalizedPapers.length < 5) {
    normalizedPapers.push(createPaper(normalizedPapers.length));
  }
  next.dissertation.papers = normalizedPapers;

  return next;
}

function loadStoredState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return ensureStateShape(JSON.parse(stored));
    }
  } catch {
    return createInitialState();
  }
  return createInitialState();
}

const AppContext = createContext(null);

function AppProvider({ children }) {
  const [state, setState] = useState(loadStoredState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      window.alert("Der Browser-Speicher ist voll. Bitte exportiere deine Daten und kürze große Inhalte.");
    }
  }, [state]);

  const updateElement = useCallback((elementId, updater) => {
    setState((current) => {
      const currentElement = current.elements[elementId] || createElementState(elementById[elementId]);
      const nextElement = typeof updater === "function" ? updater(currentElement) : { ...currentElement, ...updater };
      return {
        ...current,
        elements: {
          ...current.elements,
          [elementId]: nextElement,
        },
      };
    });
  }, []);

  const updateElementField = useCallback(
    (elementId, fieldKey, value) => {
      updateElement(elementId, (elementState) => ({
        ...elementState,
        fields: {
          ...elementState.fields,
          [fieldKey]: value,
        },
      }));
    },
    [updateElement],
  );

  const updateDissertation = useCallback((updater) => {
    setState((current) => ({
      ...current,
      dissertation:
        typeof updater === "function"
          ? updater(current.dissertation)
          : {
              ...current.dissertation,
              ...updater,
            },
    }));
  }, []);

  const updatePaper = useCallback(
    (paperId, updater) => {
      updateDissertation((dissertation) => ({
        ...dissertation,
        papers: dissertation.papers.map((paper) =>
          paper.id === paperId ? (typeof updater === "function" ? updater(paper) : { ...paper, ...updater }) : paper,
        ),
      }));
    },
    [updateDissertation],
  );

  const addPaper = useCallback(() => {
    updateDissertation((dissertation) => ({
      ...dissertation,
      papers: [...dissertation.papers, createPaper(dissertation.papers.length)],
    }));
  }, [updateDissertation]);

  const importState = useCallback((incomingState) => {
    setState(ensureStateShape(incomingState));
  }, []);

  const resetState = useCallback(() => {
    if (window.confirm("Alle lokal gespeicherten Eingaben zurücksetzen?")) {
      setState(createInitialState());
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value = useMemo(
    () => ({
      state,
      setState,
      updateElement,
      updateElementField,
      updateDissertation,
      updatePaper,
      addPaper,
      importState,
      resetState,
    }),
    [addPaper, importState, resetState, state, updateDissertation, updateElement, updateElementField, updatePaper],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function useAppState() {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error("useAppState must be used within AppProvider");
  }
  return value;
}

function usePathname() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, "", to);
      window.dispatchEvent(new PopStateEvent("popstate"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return [path, navigate];
}

const RouterContext = createContext(null);

function RouterProvider({ children }) {
  const [path, navigate] = usePathname();
  const value = useMemo(() => ({ path, navigate }), [navigate, path]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

function useRouter() {
  return useContext(RouterContext);
}

function AppLink({ to, className, children, title, onClick, ...rest }) {
  const { navigate } = useRouter();
  return (
    <a
      {...rest}
      href={to}
      title={title}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

function getElementProgress(elementState) {
  const fieldValues = Object.values(elementState.fields || {});
  const filledFields = fieldValues.filter((value) => value.trim().length > 0).length;
  const hasResult = elementState.result.trim().length > 0 ? 1 : 0;
  const total = Math.max(1, fieldValues.length + 1);
  return Math.round(((filledFields + hasResult) / total) * 100);
}

function getStatus(elementState) {
  const progress = getElementProgress(elementState);
  if (progress >= 80 && Number(elementState.clarity) >= 4) return "tragfähig";
  if (progress >= 45) return "in Arbeit";
  if (progress > 0) return "angelegt";
  return "offen";
}

function getClarityLabel(value) {
  const labels = {
    1: "roh",
    2: "unscharf",
    3: "arbeitsfähig",
    4: "klar",
    5: "belastbar",
  };
  return labels[value] || "roh";
}

function buildElementSummary(state, elementId) {
  const element = elementById[elementId];
  const elementState = state.elements[elementId];
  const fieldText = element.fields
    .map((field) => `${field.label}: ${elementState.fields[field.key] || "[noch offen]"}`)
    .join("\n");
  return `${element.nav} ${element.title}
Typ: ${element.type}
Ebene: ${element.level}
Definition: ${element.definition}
Status: ${getStatus(elementState)}
Klarheit: ${elementState.clarity}/5 (${getClarityLabel(elementState.clarity)})
Problem-Tags: ${elementState.tags.length ? elementState.tags.join(", ") : "[keine]"}

Ausarbeitung:
${fieldText}

Ergebnis:
${elementState.result || "[noch offen]"}

Notizen:
${elementState.notes || "[keine]"}

Nächster Schritt:
${elementState.nextStep || "[noch offen]"}`;
}

function getPromptContextIds(elementId) {
  const contextMap = {
    "1": ["1"],
    A: ["1", "A"],
    "2": ["1", "A", "2"],
    B: ["2", "B"],
    "3": ["2", "B", "3"],
    C: ["3", "C"],
    "4": ["3", "C", "4"],
    D: ["4", "D"],
    "5": ["1", "4", "D", "5"],
  };
  return contextMap[elementId] || [elementId];
}

function buildDissertationContext(dissertation) {
  const paperSummary = dissertation.papers
    .map(
      (paper, index) => `Paper ${index + 1}: ${paper.title || "[Titel offen]"}
Fokus: ${paper.focus || "[offen]"}
Forschungsfrage: ${paper.researchQuestion || "[offen]"}
Methode: ${paper.method || "[offen]"}
Material: ${paper.material || "[offen]"}
Erkenntnisbeitrag: ${paper.contribution || "[offen]"}
Beitrag Gesamtargumentation: ${paper.argumentationContribution || "[offen]"}
Status: ${paper.status || "[offen]"}
Tags: ${paper.tags.length ? paper.tags.join(", ") : "[keine]"}`,
    )
    .join("\n\n");

  return `Übergeordnetes Dissertationsthema:
${dissertation.theme || "[noch offen]"}

Übergeordnete Forschungsfrage:
${dissertation.researchQuestion || "[noch offen]"}

Zentrale Gesamtargumentation:
${dissertation.argumentation || "[noch offen]"}

Paper-Matrix:
${paperSummary}`;
}

function buildPrompt(state, elementId, promptTitle) {
  const element = elementById[elementId];
  const context = getPromptContextIds(elementId).map((id) => buildElementSummary(state, id)).join("\n\n---\n\n");
  const dissertationContext = elementId === "C" || elementId === "4" ? `\n\n${buildDissertationContext(state.dissertation)}` : "";

  return `Du bist Methodenberater:in für eine kumulative Dissertation und hilfst beim Forschungsverständnis-Framework.

Aufgabe:
${promptTitle}

Aktueller Framework-Baustein:
${element.nav} ${element.title}
Typ: ${element.type}
Ebene: ${element.level}
Definition: ${element.definition}

Vorliegender Kontext aus dem App-State:
${context}${dissertationContext}

Bitte liefere:
1. Eine präzisierte Formulierung oder Struktur passend zur Aufgabe.
2. Drei konkrete Hinweise, welche Annahmen, Lücken oder Dopplungen sichtbar sind.
3. Einen kurzen Vorschlag für den nächsten Arbeitsschritt.

Antworte auf Deutsch, sachlich, wissenschaftlich und nutze keine Informationen, die nicht aus dem Kontext ableitbar sind. Markiere offene Stellen ausdrücklich.`;
}

function toMarkdown(state) {
  const lines = [
    "# Forschungsverständnis-Kompass",
    "",
    `Exportdatum: ${new Date().toLocaleString("de-DE")}`,
    "",
    "## Zustände und Prozesse",
    "",
  ];

  for (const element of frameworkElements) {
    const elementState = state.elements[element.id];
    lines.push(`### ${element.nav} ${element.title}`);
    lines.push("");
    lines.push(`- Typ: ${element.type}`);
    lines.push(`- Ebene: ${element.level}`);
    lines.push(`- Status: ${getStatus(elementState)}`);
    lines.push(`- Klarheit: ${elementState.clarity}/5 (${getClarityLabel(elementState.clarity)})`);
    lines.push(`- Problem-Tags: ${elementState.tags.length ? elementState.tags.join(", ") : "-"}`);
    lines.push("");
    lines.push("#### Ausarbeitung");
    lines.push("");
    for (const field of element.fields) {
      lines.push(`**${field.label}**`);
      lines.push("");
      lines.push(elementState.fields[field.key] || "-");
      lines.push("");
    }
    lines.push("#### Ergebnis");
    lines.push("");
    lines.push(elementState.result || "-");
    lines.push("");
    lines.push("#### Nächster Schritt");
    lines.push("");
    lines.push(elementState.nextStep || "-");
    lines.push("");
  }

  lines.push("## Kumulative Dissertation");
  lines.push("");
  lines.push(`**Übergeordnetes Dissertationsthema:** ${state.dissertation.theme || "-"}`);
  lines.push("");
  lines.push(`**Übergeordnete Forschungsfrage:** ${state.dissertation.researchQuestion || "-"}`);
  lines.push("");
  lines.push(`**Zentrale Gesamtargumentation:** ${state.dissertation.argumentation || "-"}`);
  lines.push("");
  lines.push("### Paper-Matrix");
  lines.push("");
  lines.push("| Paper | Titel | Fokus | Forschungsfrage | Methode | Material | Beitrag | Status | Tags |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  state.dissertation.papers.forEach((paper, index) => {
    lines.push(
      `| ${index + 1} | ${escapeMarkdownCell(paper.title)} | ${escapeMarkdownCell(paper.focus)} | ${escapeMarkdownCell(
        paper.researchQuestion,
      )} | ${escapeMarkdownCell(paper.method)} | ${escapeMarkdownCell(paper.material)} | ${escapeMarkdownCell(
        paper.contribution,
      )} | ${escapeMarkdownCell(paper.status)} | ${escapeMarkdownCell(paper.tags.join(", "))} |`,
    );
  });
  lines.push("");
  lines.push("## Offene Lücken und Dopplungen");
  lines.push("");
  lines.push("### Offene Lücken");
  lines.push("");
  lines.push(state.overviewNotes.gaps || buildGapSummary(state).join("\n") || "-");
  lines.push("");
  lines.push("### Dopplungen");
  lines.push("");
  lines.push(state.overviewNotes.duplications || buildDuplicationSummary(state).join("\n") || "-");
  lines.push("");

  return lines.join("\n");
}

function escapeMarkdownCell(value) {
  return String(value || "-").replace(/\|/g, "\\|").replace(/\n/g, "<br>");
}

function downloadText(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function buildGapSummary(state) {
  const gaps = [];
  for (const element of frameworkElements) {
    const elementState = state.elements[element.id];
    if (!elementState.result.trim()) {
      gaps.push(`- ${element.nav} ${element.shortTitle}: Ergebnisfeld ist noch offen.`);
    }
    if (Number(elementState.clarity) <= 2 && getElementProgress(elementState) > 0) {
      gaps.push(`- ${element.nav} ${element.shortTitle}: Klarheit liegt bei ${elementState.clarity}/5.`);
    }
    elementState.tags
      .filter((tag) => /lücke|gap|offen|unklar/i.test(tag))
      .forEach((tag) => gaps.push(`- ${element.nav} ${element.shortTitle}: Tag "${tag}".`));
  }
  state.dissertation.papers.forEach((paper, index) => {
    if (!paper.title.trim() || !paper.researchQuestion.trim() || !paper.contribution.trim()) {
      gaps.push(`- Paper ${index + 1}: Titel, Forschungsfrage oder Erkenntnisbeitrag ist noch nicht vollständig.`);
    }
    paper.tags
      .filter((tag) => /lücke|gap|offen|unklar/i.test(tag))
      .forEach((tag) => gaps.push(`- Paper ${index + 1}: Tag "${tag}".`));
  });
  return gaps.slice(0, 16);
}

function buildDuplicationSummary(state) {
  const duplications = [];
  for (const element of frameworkElements) {
    const elementState = state.elements[element.id];
    elementState.tags
      .filter((tag) => /dopplung|redundanz|duplicate|überschneidung/i.test(tag))
      .forEach((tag) => duplications.push(`- ${element.nav} ${element.shortTitle}: Tag "${tag}".`));
  }
  state.dissertation.papers.forEach((paper, index) => {
    paper.tags
      .filter((tag) => /dopplung|redundanz|duplicate|überschneidung/i.test(tag))
      .forEach((tag) => duplications.push(`- Paper ${index + 1}: Tag "${tag}".`));
  });
  if (!duplications.length) {
    const focusMap = new Map();
    state.dissertation.papers.forEach((paper, index) => {
      const normalized = paper.focus.trim().toLowerCase();
      if (!normalized) return;
      const existing = focusMap.get(normalized) || [];
      existing.push(index + 1);
      focusMap.set(normalized, existing);
    });
    focusMap.forEach((papers, focus) => {
      if (papers.length > 1) {
        duplications.push(`- Mögliche Fokus-Dopplung bei "${focus}" in Paper ${papers.join(", ")}.`);
      }
    });
  }
  return duplications.slice(0, 16);
}

function App() {
  return (
    <AppProvider>
      <RouterProvider>
        <Shell />
      </RouterProvider>
      <Analytics />
    </AppProvider>
  );
}

function Shell() {
  const { path } = useRouter();
  const activeElementId = routeByPath[path];

  return (
    <div className="app-shell">
      <ProcessNav activePath={path} />
      <main className="main">
        {path === "/" ? <StartPage /> : null}
        {activeElementId ? <DetailPage elementId={activeElementId} /> : null}
        {path === "/uebersicht" ? <OverviewPage /> : null}
        {!activeElementId && path !== "/" && path !== "/uebersicht" ? <NotFoundPage /> : null}
      </main>
    </div>
  );
}

function ProcessNav({ activePath }) {
  const { resetState } = useAppState();

  return (
    <header className="topbar">
      <div className="brand-row">
        <AppLink to="/" className="brand">
          <span className="brand-mark">FK</span>
          <span className="brand-copy">
            <span className="brand-title">Forschungsverständnis-Kompass</span>
            <span className="brand-subtitle">Canvas für kumulative Promotionsvorhaben</span>
          </span>
        </AppLink>
        <button type="button" className="ghost-button reset-button" onClick={resetState} title="Lokale Daten zurücksetzen">
          <RefreshCcw size={16} aria-hidden="true" />
          <span>Zurücksetzen</span>
        </button>
      </div>
      <nav className="process-nav" aria-label="Prozessnavigation">
        {navItems.map((item) => (
          <AppLink
            key={item.path}
            to={item.path}
            className={`nav-pill ${activePath === item.path ? "active" : ""}`}
          >
            {item.label}
          </AppLink>
        ))}
      </nav>
    </header>
  );
}

function StartPage() {
  const { state } = useAppState();
  const completed = frameworkElements.filter((element) => getStatus(state.elements[element.id]) === "tragfähig").length;
  const openTags = frameworkElements.reduce((sum, element) => sum + state.elements[element.id].tags.length, 0);

  return (
    <div className="page-grid">
      <section className="intro-band">
        <div>
          <p className="eyebrow">Interaktives Forschungsverständnis-Canvas</p>
          <h1>Fortschritt Forschungsvorhaben</h1>
          <p className="lead">
            Arbeite vom Realweltproblem über Prinzipien, Forschungsstand, kumulative Paper-Architektur und
            Transfer zurück zur realweltlichen Problemlösung.
          </p>
        </div>
        <div className="summary-strip" aria-label="Arbeitsstand">
          <Metric label="tragfähige Bausteine" value={`${completed}/9`} />
          <Metric label="Problem-Tags" value={openTags} />
          <Metric
            label="Ø Klarheit"
            value={(
              frameworkElements.reduce((sum, element) => sum + Number(state.elements[element.id].clarity), 0) /
              frameworkElements.length
            ).toFixed(1)}
          />
        </div>
      </section>
      <FrameworkCanvas />
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function FrameworkCanvas() {
  const { state } = useAppState();
  const canvasItems = [
    { id: "1", style: { left: "18%", top: "72%" } },
    { id: "A", style: { left: "18%", top: "47%" }, process: "vertical" },
    { id: "2", style: { left: "18%", top: "22%" } },
    { id: "B", style: { left: "38%", top: "22%" }, process: "horizontal" },
    { id: "3", style: { left: "54%", top: "22%" } },
    { id: "C", style: { left: "70%", top: "22%" }, process: "horizontal" },
    { id: "4", style: { left: "86%", top: "22%" } },
    { id: "D", style: { left: "86%", top: "47%" }, process: "vertical" },
    { id: "5", style: { left: "86%", top: "72%" } },
  ];

  return (
    <section className="canvas-section" aria-labelledby="canvas-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Framework</p>
          <h2 id="canvas-title">Canvas mit zwei Ebenen und zwei Achsen</h2>
        </div>
        <AppLink to="/uebersicht" className="secondary-button">
          <FileText size={16} aria-hidden="true" />
          Übersicht
        </AppLink>
      </div>
      <div className="canvas-scroll">
        <div className="framework-canvas">
          <div className="axis y-axis">
            <span>Abstraktion</span>
          </div>
          <div className="axis x-axis">
            <span>Erkenntnis</span>
          </div>
          <div className="level-label principle">Prinzipienebene</div>
          <div className="level-label phenomenon">Phänomenebene</div>
          <div className="level-band top" />
          <div className="level-band bottom" />
          <svg className="canvas-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 18 72 L 18 22 L 86 22 L 86 72" />
            <path d="M 18 22 L 86 22" className="soft-line" />
          </svg>
          {canvasItems.map((item) => (
            <CanvasNode
              key={item.id}
              element={elementById[item.id]}
              elementState={state.elements[item.id]}
              style={item.style}
              process={item.process}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CanvasNode({ element, elementState, style, process }) {
  const clarity = Number(elementState.clarity);
  const status = getStatus(elementState);
  return (
    <AppLink
      to={element.path}
      className={`canvas-node ${element.type === "Prozess" ? "process" : "state"} ${process || ""}`}
      style={style}
      title={`${element.nav} ${element.title}`}
    >
      <span className="node-label">{element.nav}</span>
      <span className="node-body">
        <strong>{element.shortTitle}</strong>
        <span>{status}</span>
      </span>
      <span className="node-meta">
        <span>{elementState.tags.length} Tags</span>
        <span>Klarheit {clarity}/5</span>
      </span>
    </AppLink>
  );
}

function DetailPage({ elementId }) {
  const element = elementById[elementId];
  const { state, updateElement, updateElementField } = useAppState();
  const elementState = state.elements[elementId];
  const currentIndex = processOrder.indexOf(elementId);
  const previous = processOrder[currentIndex - 1] ? elementById[processOrder[currentIndex - 1]] : null;
  const next = processOrder[currentIndex + 1] ? elementById[processOrder[currentIndex + 1]] : null;

  return (
    <div className="detail-page">
      <section className="detail-hero">
        <div>
          <p className="eyebrow">
            {element.type} · {element.level}
          </p>
          <h1>
            {element.nav} {element.title}
          </h1>
          <p className="lead">{element.definition}</p>
        </div>
        <div className="detail-status-card">
          <span>Status</span>
          <strong>{getStatus(elementState)}</strong>
          <div className="progress-track" aria-label="Bearbeitungsfortschritt">
            <span style={{ width: `${getElementProgress(elementState)}%` }} />
          </div>
          <small>{getElementProgress(elementState)}% ausgefüllt</small>
        </div>
      </section>

      <div className="detail-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>Leitfragen</h2>
          </div>
          <ol className="question-list">
            {element.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </section>

        <section className="panel work-panel">
          <div className="panel-heading">
            <h2>Ausarbeitung</h2>
            <span className="autosave">
              <Save size={14} aria-hidden="true" />
              lokal gespeichert
            </span>
          </div>
          <div className="field-grid">
            {element.fields.map((field) => (
              <label className="field" key={field.key}>
                <span>{field.label}</span>
                <textarea
                  value={elementState.fields[field.key]}
                  onChange={(event) => updateElementField(elementId, field.key, event.target.value)}
                  rows={4}
                />
              </label>
            ))}
            <label className="field full">
              <span>Notizen</span>
              <textarea
                value={elementState.notes}
                onChange={(event) => updateElement(elementId, { ...elementState, notes: event.target.value })}
                rows={4}
              />
            </label>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <h2>Ergebnis und Klarheit</h2>
          </div>
          <label className="field">
            <span>Ergebnisfeld</span>
            <textarea
              value={elementState.result}
              onChange={(event) => updateElement(elementId, { ...elementState, result: event.target.value })}
              rows={7}
            />
          </label>
          <label className="range-field">
            <span>
              Klarheit: {elementState.clarity}/5 · {getClarityLabel(elementState.clarity)}
            </span>
            <input
              type="range"
              min="1"
              max="5"
              value={elementState.clarity}
              onChange={(event) => updateElement(elementId, { ...elementState, clarity: Number(event.target.value) })}
            />
          </label>
          <TagEditor
            label="Problem-Tags"
            tags={elementState.tags}
            onChange={(tags) => updateElement(elementId, { ...elementState, tags })}
          />
          <label className="field">
            <span>Nächster Schritt</span>
            <textarea
              value={elementState.nextStep}
              onChange={(event) => updateElement(elementId, { ...elementState, nextStep: event.target.value })}
              rows={3}
            />
          </label>
        </section>

        {elementId === "C" ? <DissertationSection /> : null}

        <PromptHelper elementId={elementId} />
      </div>

      <footer className="detail-footer">
        {previous ? (
          <AppLink to={previous.path} className="secondary-button">
            <ArrowLeft size={16} aria-hidden="true" />
            {previous.nav} {previous.shortTitle}
          </AppLink>
        ) : (
          <AppLink to="/" className="secondary-button">
            <Home size={16} aria-hidden="true" />
            Canvas
          </AppLink>
        )}
        <AppLink to="/" className="ghost-button">
          <Home size={16} aria-hidden="true" />
          Zurück zum Canvas
        </AppLink>
        {next ? (
          <AppLink to={next.path} className="primary-button">
            {next.nav} {next.shortTitle}
            <ArrowRight size={16} aria-hidden="true" />
          </AppLink>
        ) : (
          <AppLink to="/uebersicht" className="primary-button">
            Übersicht
            <ArrowRight size={16} aria-hidden="true" />
          </AppLink>
        )}
      </footer>
    </div>
  );
}

function TagEditor({ label, tags, onChange }) {
  const [draft, setDraft] = useState("");

  const addTag = useCallback(() => {
    const nextTag = draft.trim();
    if (!nextTag || tags.includes(nextTag)) {
      setDraft("");
      return;
    }
    onChange([...tags, nextTag]);
    setDraft("");
  }, [draft, onChange, tags]);

  return (
    <div className="tag-editor">
      <span className="field-label">{label}</span>
      <div className="tag-list">
        {tags.length ? (
          tags.map((tag) => (
            <button key={tag} type="button" className="tag" onClick={() => onChange(tags.filter((item) => item !== tag))}>
              {tag}
            </button>
          ))
        ) : (
          <span className="empty-hint">Noch keine Tags</span>
        )}
      </div>
      <div className="tag-input-row">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTag();
            }
          }}
          placeholder="z. B. Lücke, Dopplung, unklar"
        />
        <button type="button" className="icon-button" onClick={addTag} title="Tag hinzufügen">
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function DissertationSection() {
  const { state, updateDissertation, updatePaper, addPaper } = useAppState();
  const { dissertation } = state;

  return (
    <section className="panel dissertation-panel">
      <div className="panel-heading">
        <div>
          <h2>Kumulative Dissertation</h2>
          <p>Prozess C verortet mindestens fünf Paper zwischen Forschungsstand und saturierter Erkenntnis.</p>
        </div>
        <button type="button" className="secondary-button" onClick={addPaper}>
          <Plus size={16} aria-hidden="true" />
          Paper
        </button>
      </div>

      <div className="field-grid">
        <label className="field">
          <span>Übergeordnetes Dissertationsthema</span>
          <textarea
            value={dissertation.theme}
            onChange={(event) => updateDissertation({ theme: event.target.value })}
            rows={3}
          />
        </label>
        <label className="field">
          <span>Übergeordnete Forschungsfrage</span>
          <textarea
            value={dissertation.researchQuestion}
            onChange={(event) => updateDissertation({ researchQuestion: event.target.value })}
            rows={3}
          />
        </label>
        <label className="field full">
          <span>Zentrale Gesamtargumentation</span>
          <textarea
            value={dissertation.argumentation}
            onChange={(event) => updateDissertation({ argumentation: event.target.value })}
            rows={4}
          />
        </label>
      </div>

      <div className="paper-grid">
        {dissertation.papers.map((paper, index) => (
          <PaperCard key={paper.id} paper={paper} index={index} updatePaper={updatePaper} />
        ))}
      </div>
    </section>
  );
}

function PaperCard({ paper, index, updatePaper }) {
  return (
    <article className="paper-card">
      <div className="paper-card-heading">
        <h3>Paper {index + 1}</h3>
        <label>
          <span>Status</span>
          <select
            value={paper.status}
            onChange={(event) => updatePaper(paper.id, { ...paper, status: event.target.value })}
          >
            {paperStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="paper-fields">
        {paperFields.map((field) => (
          <label className="field compact" key={field.key}>
            <span>{field.label}</span>
            <textarea
              value={paper[field.key]}
              onChange={(event) => updatePaper(paper.id, { ...paper, [field.key]: event.target.value })}
              rows={field.key === "title" ? 2 : 3}
            />
          </label>
        ))}
      </div>
      <TagEditor label="Problem-Tags" tags={paper.tags} onChange={(tags) => updatePaper(paper.id, { ...paper, tags })} />
    </article>
  );
}

function PromptHelper({ elementId }) {
  const { state, updateElement } = useAppState();
  const element = elementById[elementId];
  const elementState = state.elements[elementId];
  const [activePrompt, setActivePrompt] = useState(element.prompts[0]);
  const [copied, setCopied] = useState(false);
  const [answer, setAnswer] = useState("");
  const prompt = useMemo(() => buildPrompt(state, elementId, activePrompt), [activePrompt, elementId, state]);

  useEffect(() => {
    setActivePrompt(element.prompts[0]);
    setAnswer("");
    setCopied(false);
  }, [element.prompts, elementId]);

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const appendToNotes = () => {
    if (!answer.trim()) return;
    updateElement(elementId, {
      ...elementState,
      notes: [elementState.notes, `KI-Antwort zu "${activePrompt}":\n${answer}`].filter(Boolean).join("\n\n"),
    });
  };

  const moveToResult = () => {
    if (!answer.trim()) return;
    updateElement(elementId, { ...elementState, result: answer });
  };

  const moveToNextStep = () => {
    if (!answer.trim()) return;
    updateElement(elementId, { ...elementState, nextStep: answer });
  };

  return (
    <section className="panel prompt-panel">
      <div className="panel-heading">
        <div>
          <h2>Prompt-Hilfen</h2>
          <p>Prompts werden lokal aus deinen bisherigen Eingaben erzeugt. Es wird keine KI-Anfrage gesendet.</p>
        </div>
      </div>
      <div className="prompt-tabs" role="tablist" aria-label="Prompt-Hilfen">
        {element.prompts.map((promptTitle) => (
          <button
            key={promptTitle}
            type="button"
            className={promptTitle === activePrompt ? "active" : ""}
            onClick={() => setActivePrompt(promptTitle)}
          >
            {promptTitle}
          </button>
        ))}
      </div>
      <div className="prompt-layout">
        <div className="prompt-box">
          <div className="prompt-toolbar">
            <strong>{activePrompt}</strong>
            <button type="button" className="secondary-button" onClick={copyPrompt}>
              {copied ? <ClipboardCheck size={16} aria-hidden="true" /> : <Clipboard size={16} aria-hidden="true" />}
              {copied ? "Kopiert" : "Prompt kopieren"}
            </button>
          </div>
          <pre>{prompt}</pre>
        </div>
        <div className="answer-box">
          <label className="field">
            <span>KI-Antwort hier einfügen</span>
            <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} rows={11} />
          </label>
          <div className="action-row">
            <button type="button" className="secondary-button" onClick={appendToNotes}>
              In Notizen übernehmen
            </button>
            <button type="button" className="secondary-button" onClick={moveToResult}>
              In Ergebnis übernehmen
            </button>
            <button type="button" className="primary-button" onClick={moveToNextStep}>
              Als nächsten Schritt übernehmen
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function OverviewPage() {
  const { state, importState } = useAppState();
  const [importDraft, setImportDraft] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const { setState } = useAppState();
  const gaps = buildGapSummary(state);
  const duplications = buildDuplicationSummary(state);

  const exportJson = () => {
    downloadText("forschungsverstaendnis-kompass.json", JSON.stringify(state, null, 2), "application/json");
  };

  const exportMarkdown = () => {
    downloadText("forschungsverstaendnis-kompass.md", toMarkdown(state), "text/markdown");
  };

  const importJson = () => {
    try {
      importState(JSON.parse(importDraft));
      setImportMessage("Import abgeschlossen.");
      setImportDraft("");
    } catch {
      setImportMessage("Import fehlgeschlagen: JSON konnte nicht gelesen werden.");
    }
  };

  return (
    <div className="overview-page">
      <section className="detail-hero">
        <div>
          <p className="eyebrow">Übersicht</p>
          <h1>Gesamtstand des Forschungsverständnisses</h1>
          <p className="lead">
            Ergebnisse, Klarheitswerte, Problem-Tags, nächste Schritte und Paper-Matrix an einem Ort.
          </p>
        </div>
        <div className="export-card">
          <button type="button" className="primary-button" onClick={exportMarkdown}>
            <Download size={16} aria-hidden="true" />
            Markdown
          </button>
          <button type="button" className="secondary-button" onClick={exportJson}>
            <FileJson size={16} aria-hidden="true" />
            JSON
          </button>
        </div>
      </section>

      <section className="panel overview-panel">
        <div className="panel-heading">
          <h2>Zustände und Prozesse</h2>
        </div>
        <div className="overview-list">
          {frameworkElements.map((element) => {
            const elementState = state.elements[element.id];
            return (
              <article className="overview-item" key={element.id}>
                <div>
                  <AppLink to={element.path} className="overview-title">
                    <span>{element.nav}</span>
                    <strong>{element.title}</strong>
                  </AppLink>
                  <p>{elementState.result || "Noch keine Ergebnisformulierung."}</p>
                </div>
                <div className="overview-meta">
                  <span>{getStatus(elementState)}</span>
                  <span>Klarheit {elementState.clarity}/5</span>
                  <span>{elementState.tags.length ? elementState.tags.join(", ") : "keine Tags"}</span>
                  <span>{elementState.nextStep || "kein nächster Schritt"}</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h2>Paper-Matrix</h2>
        </div>
        <div className="table-scroll">
          <table className="paper-table">
            <thead>
              <tr>
                <th>Paper</th>
                <th>Titel</th>
                <th>Fokus</th>
                <th>Forschungsfrage</th>
                <th>Methode</th>
                <th>Material</th>
                <th>Erkenntnisbeitrag</th>
                <th>Gesamtargumentation</th>
                <th>Status</th>
                <th>Tags</th>
              </tr>
            </thead>
            <tbody>
              {state.dissertation.papers.map((paper, index) => (
                <tr key={paper.id}>
                  <td>{index + 1}</td>
                  <td>{paper.title || "-"}</td>
                  <td>{paper.focus || "-"}</td>
                  <td>{paper.researchQuestion || "-"}</td>
                  <td>{paper.method || "-"}</td>
                  <td>{paper.material || "-"}</td>
                  <td>{paper.contribution || "-"}</td>
                  <td>{paper.argumentationContribution || "-"}</td>
                  <td>{paper.status}</td>
                  <td>{paper.tags.length ? paper.tags.join(", ") : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="split-panels">
        <div className="panel">
          <div className="panel-heading">
            <h2>Offene Lücken</h2>
          </div>
          <ul className="insight-list">
            {(gaps.length ? gaps : ["- Keine offenen Lücken automatisch erkannt."]).map((gap) => (
              <li key={gap}>{gap.replace(/^- /, "")}</li>
            ))}
          </ul>
          <label className="field">
            <span>Eigene Lückennotiz</span>
            <textarea
              value={state.overviewNotes.gaps}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  overviewNotes: { ...current.overviewNotes, gaps: event.target.value },
                }))
              }
              rows={4}
            />
          </label>
        </div>
        <div className="panel">
          <div className="panel-heading">
            <h2>Dopplungen</h2>
          </div>
          <ul className="insight-list">
            {(duplications.length ? duplications : ["- Keine Dopplungen automatisch erkannt."]).map((duplication) => (
              <li key={duplication}>{duplication.replace(/^- /, "")}</li>
            ))}
          </ul>
          <label className="field">
            <span>Eigene Dopplungsnotiz</span>
            <textarea
              value={state.overviewNotes.duplications}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  overviewNotes: { ...current.overviewNotes, duplications: event.target.value },
                }))
              }
              rows={4}
            />
          </label>
        </div>
      </section>

      <section className="panel import-panel">
        <div className="panel-heading">
          <div>
            <h2>Export und Import</h2>
            <p>JSON kann später wieder importiert werden. Markdown ist für Dokumentation und Abgabe gedacht.</p>
          </div>
          <div className="action-row compact-actions">
            <button type="button" className="secondary-button" onClick={exportMarkdown}>
              <FileText size={16} aria-hidden="true" />
              Markdown exportieren
            </button>
            <button type="button" className="secondary-button" onClick={exportJson}>
              <FileJson size={16} aria-hidden="true" />
              JSON exportieren
            </button>
          </div>
        </div>
        <div className="import-grid">
          <label className="field">
            <span>JSON einfügen</span>
            <textarea value={importDraft} onChange={(event) => setImportDraft(event.target.value)} rows={8} />
          </label>
          <div className="import-actions">
            <label className="file-button">
              <Upload size={16} aria-hidden="true" />
              JSON-Datei wählen
              <input
                type="file"
                accept="application/json,.json"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  file.text().then(setImportDraft);
                }}
              />
            </label>
            <button type="button" className="primary-button" onClick={importJson} disabled={!importDraft.trim()}>
              <Import size={16} aria-hidden="true" />
              JSON importieren
            </button>
            {importMessage ? <p className="import-message">{importMessage}</p> : null}
          </div>
        </div>
      </section>
    </div>
  );
}

function NotFoundPage() {
  return (
    <section className="panel not-found">
      <h1>Seite nicht gefunden</h1>
      <p>Der angeforderte Pfad gehört nicht zum Forschungsverständnis-Kompass.</p>
      <AppLink to="/" className="primary-button">
        <Home size={16} aria-hidden="true" />
        Zum Canvas
      </AppLink>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
