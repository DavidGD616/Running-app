/**
 * A compact, deterministic schedule skeleton for the plan builder.
 *
 * These templates deliberately describe placement and session intent only.
 * Session distance, duration, workout type, and all display copy belong to
 * later builder stages, so this module remains locale-free and safe to reuse.
 *
 * Days use the ISO week convention: 1 is Monday and 7 is Sunday. The catalog
 * is intentionally sparse; `selectWeekTemplate` chooses the closest available
 * run-day template across a deterministic readiness fallback chain.
 */

export type TemplateRaceType =
  | "fiveK"
  | "tenK"
  | "halfMarathon"
  | "marathon";

export type TemplatePhase =
  | "base"
  | "build"
  | "specific"
  | "peak"
  | "taperRace";

export type TemplateReadinessLevel =
  | "raceReady"
  | "prepared"
  | "developing"
  | "underprepared"
  | "unsupported";

export type WeekSlotDay = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type TemplateRunDays = WeekSlotDay;

export type WeekSlotKind =
  | "rest"
  | "easy"
  | "strides"
  | "quality"
  | "longRun";

export type QualityIntent =
  | "steady"
  | "tempo"
  | "threshold"
  | "hillRepeats"
  | "intervals"
  | "racePace"
  | "sharpener";

export type WeekSlotTemplate = {
  day: WeekSlotDay;
  kind: WeekSlotKind;
  qualityIntent?: QualityIntent;
};

export type WeekTemplateInput = {
  raceType: TemplateRaceType;
  phase: TemplatePhase;
  runDays: number;
  readinessLevel: TemplateReadinessLevel;
};

export type WeekTemplateCatalogEntry = {
  raceType: TemplateRaceType;
  phase: TemplatePhase;
  readinessLevel: TemplateReadinessLevel;
  runDays: TemplateRunDays;
  slots: readonly WeekSlotTemplate[];
};

export type WeekTemplateFallback = {
  readiness: boolean;
  runDays: boolean;
};

export type SelectedWeekTemplate = {
  slots: WeekSlotTemplate[];
  matchedRaceType: TemplateRaceType;
  matchedPhase: TemplatePhase;
  matchedReadinessLevel: TemplateReadinessLevel;
  matchedRunDays: TemplateRunDays;
  fallback: WeekTemplateFallback;
};

type SparseTemplate = WeekTemplateCatalogEntry;

const REST: WeekSlotKind = "rest";
const EASY: WeekSlotKind = "easy";
const STRIDES: WeekSlotKind = "strides";
const QUALITY: WeekSlotKind = "quality";
const LONG_RUN: WeekSlotKind = "longRun";

const DAYS: readonly WeekSlotDay[] = [1, 2, 3, 4, 5, 6, 7];

const readinessFallbackOrder: Record<
  TemplateReadinessLevel,
  readonly TemplateReadinessLevel[]
> = {
  raceReady: ["raceReady", "prepared", "developing", "underprepared"],
  prepared: ["prepared", "raceReady", "developing", "underprepared"],
  developing: ["developing", "prepared", "raceReady", "underprepared"],
  underprepared: ["underprepared"],
  unsupported: ["unsupported", "underprepared"],
};

function slots(
  ...definitions: ReadonlyArray<
    readonly [WeekSlotKind, QualityIntent?]
  >
): readonly WeekSlotTemplate[] {
  if (definitions.length !== DAYS.length) {
    throw new Error("Week templates must contain exactly seven daily slots.");
  }

  return definitions.map(([kind, qualityIntent], index) => ({
    day: DAYS[index],
    kind,
    ...(qualityIntent == null ? {} : { qualityIntent }),
  }));
}

function twoDay(): readonly WeekSlotTemplate[] {
  return slots(
    [REST],
    [EASY],
    [REST],
    [REST],
    [REST],
    [REST],
    [LONG_RUN],
  );
}

function threeDay(
  qualityIntent: QualityIntent | null,
): readonly WeekSlotTemplate[] {
  return slots(
    [REST],
    qualityIntent == null ? [EASY] : [QUALITY, qualityIntent],
    [REST],
    [REST],
    [EASY],
    [REST],
    [LONG_RUN],
  );
}

function fourDay(
  qualityIntent: QualityIntent | null,
  saturdayKind: "easy" | "strides" = "strides",
): readonly WeekSlotTemplate[] {
  if (qualityIntent == null) {
    return slots(
      [REST],
      [EASY],
      [REST],
      [STRIDES],
      [REST],
      [EASY],
      [LONG_RUN],
    );
  }

  return slots(
    [REST],
    [QUALITY, qualityIntent],
    [REST],
    [EASY],
    [REST],
    [saturdayKind === "strides" ? STRIDES : EASY],
    [LONG_RUN],
  );
}

function fiveDay(
  qualityIntent: QualityIntent | null,
  secondaryQualityIntent: QualityIntent | null,
): readonly WeekSlotTemplate[] {
  return slots(
    [REST],
    qualityIntent == null ? [EASY] : [QUALITY, qualityIntent],
    [EASY],
    secondaryQualityIntent == null
      ? [STRIDES]
      : [QUALITY, secondaryQualityIntent],
    [REST],
    [EASY],
    [LONG_RUN],
  );
}

function sixDay(
  qualityIntent: QualityIntent | null,
  secondaryQualityIntent: QualityIntent | null,
): readonly WeekSlotTemplate[] {
  return slots(
    [EASY],
    qualityIntent == null ? [EASY] : [QUALITY, qualityIntent],
    [EASY],
    secondaryQualityIntent == null
      ? [STRIDES]
      : [QUALITY, secondaryQualityIntent],
    [REST],
    [EASY],
    [LONG_RUN],
  );
}

type PhaseIntentCatalogue = Record<TemplatePhase, QualityIntent | null>;

const phaseQualityIntentByRace: Record<
  TemplateRaceType,
  PhaseIntentCatalogue
> = {
  fiveK: {
    base: null,
    build: "intervals",
    specific: "intervals",
    peak: "intervals",
    taperRace: "racePace",
  },
  tenK: {
    base: null,
    build: "threshold",
    specific: "intervals",
    peak: "intervals",
    taperRace: "racePace",
  },
  halfMarathon: {
    base: null,
    build: "threshold",
    specific: "tempo",
    peak: "tempo",
    taperRace: "racePace",
  },
  marathon: {
    base: null,
    build: "hillRepeats",
    specific: "racePace",
    peak: "racePace",
    taperRace: "racePace",
  },
};

const phaseSecondaryQualityIntentByRace: Record<
  TemplateRaceType,
  PhaseIntentCatalogue
> = {
  fiveK: {
    base: null,
    build: "hillRepeats",
    specific: "tempo",
    peak: null,
    taperRace: null,
  },
  tenK: {
    base: null,
    build: "intervals",
    specific: "tempo",
    peak: null,
    taperRace: null,
  },
  halfMarathon: {
    base: null,
    build: "hillRepeats",
    specific: "racePace",
    peak: "racePace",
    taperRace: null,
  },
  marathon: {
    base: null,
    build: "threshold",
    specific: "tempo",
    peak: null,
    taperRace: null,
  },
};

function template(
  raceType: TemplateRaceType,
  phase: TemplatePhase,
  readinessLevel: TemplateReadinessLevel,
  runDays: TemplateRunDays,
  slotsForWeek: readonly WeekSlotTemplate[],
): SparseTemplate {
  return {
    raceType,
    phase,
    readinessLevel,
    runDays,
    slots: slotsForWeek,
  };
}

function raceTemplates(raceType: TemplateRaceType): SparseTemplate[] {
  const templates: SparseTemplate[] = [];

  for (
    const phase of [
      "base",
      "build",
      "specific",
      "peak",
      "taperRace",
    ] as const
  ) {
    const qualityIntent = phaseQualityIntentByRace[raceType][phase];
    const secondaryQualityIntent =
      phaseSecondaryQualityIntentByRace[raceType][phase];
    templates.push(
      template(raceType, phase, "underprepared", 2, twoDay()),
      template(raceType, phase, "developing", 3, threeDay(qualityIntent)),
      template(
        raceType,
        phase,
        "prepared",
        4,
        fourDay(qualityIntent, phase === "peak" ? "easy" : "strides"),
      ),
      template(
        raceType,
        phase,
        "raceReady",
        5,
        fiveDay(qualityIntent, secondaryQualityIntent),
      ),
      template(
        raceType,
        phase,
        "raceReady",
        6,
        sixDay(qualityIntent, secondaryQualityIntent),
      ),
    );
  }

  return templates;
}

/**
 * Canonical sparse template catalog. Every standard race and session phase is
 * represented; availability is deliberately sparse so the selector's
 * transparent run-day/readiness fallback behavior remains observable.
 *
 * Half-marathon four-day patterns are intentionally fixed as follows:
 * - base: Tue easy, Thu strides, Sat easy, Sun long run
 * - build: Tue threshold, Thu easy, Sat strides, Sun long run
 * - specific: Tue tempo, Thu easy, Sat strides, Sun long run
 * - peak: Tue tempo, Thu easy, Sat easy, Sun long run
 * - taperRace: Tue race pace, Thu easy, Sat strides, Sun long run
 */
export const WEEK_SLOT_TEMPLATES: readonly WeekTemplateCatalogEntry[] = Object
  .freeze(
    [
      ...raceTemplates("fiveK"),
      ...raceTemplates("tenK"),
      ...raceTemplates("halfMarathon"),
      ...raceTemplates("marathon"),
    ].map((entry) =>
      Object.freeze({
        ...entry,
        slots: Object.freeze(
          entry.slots.map((slot) => Object.freeze({ ...slot })),
        ),
      })
    ),
  );

function normalizedRunDays(runDays: number): TemplateRunDays {
  if (!Number.isFinite(runDays)) return 1;
  return Math.max(1, Math.min(7, Math.round(runDays))) as TemplateRunDays;
}

type TemplateCandidate = {
  template: SparseTemplate;
  readinessPosition: number;
};

function bestRunDayMatch(
  candidates: readonly TemplateCandidate[],
  requestedRunDays: number,
): SparseTemplate {
  return [...candidates].sort((left, right) => {
    const leftDistance = Math.abs(
      left.template.runDays - requestedRunDays,
    );
    const rightDistance = Math.abs(
      right.template.runDays - requestedRunDays,
    );
    if (leftDistance !== rightDistance) return leftDistance - rightDistance;

    if (left.readinessPosition !== right.readinessPosition) {
      return left.readinessPosition - right.readinessPosition;
    }

    // A lower volume pattern is the deterministic, conservative tie-breaker.
    return left.template.runDays - right.template.runDays;
  })[0].template;
}

/**
 * Selects a seven-day schedule skeleton. It first finds the nearest available
 * run-day count across the fixed readiness fallback chain, then prefers the
 * closest readiness tier. No randomization or mutable catalog state is
 * involved.
 */
export function selectWeekTemplate(
  input: WeekTemplateInput,
): SelectedWeekTemplate {
  const requestedRunDays = normalizedRunDays(input.runDays);
  const sameRaceAndPhase = WEEK_SLOT_TEMPLATES.filter((candidate) =>
    candidate.raceType === input.raceType && candidate.phase === input.phase
  );

  const candidates = readinessFallbackOrder[input.readinessLevel].flatMap(
    (readinessLevel, readinessPosition) =>
      sameRaceAndPhase
        .filter((candidate) => candidate.readinessLevel === readinessLevel)
        .map((template) => ({ template, readinessPosition })),
  );
  if (candidates.length > 0) {
    const matched = bestRunDayMatch(candidates, requestedRunDays);
    return {
      slots: matched.slots.map((slot) => ({ ...slot })),
      matchedRaceType: matched.raceType,
      matchedPhase: matched.phase,
      matchedReadinessLevel: matched.readinessLevel,
      matchedRunDays: matched.runDays,
      fallback: {
        readiness: matched.readinessLevel !== input.readinessLevel,
        runDays: matched.runDays !== requestedRunDays,
      },
    };
  }

  throw new Error(
    `Missing week template for ${input.raceType}/${input.phase}.`,
  );
}

/** Returns a defensive copy of the daily slots selected by `selectWeekTemplate`. */
export function selectWeekSlotTemplates(
  input: WeekTemplateInput,
): WeekSlotTemplate[] {
  return selectWeekTemplate(input).slots;
}
