import type { QaScores } from "@/entities/qa-scores/qa-scores";
import { readQaScores } from "@/infrastructure/qa-scores/qa-scores.repository";

/** What the quality-score use case needs from storage. */
export type QaScoreSource = { readQaScores(): QaScores | undefined };

export function createQaScoreUseCases(source: QaScoreSource) {
  return { getQaScores: () => source.readQaScores() };
}

export const { getQaScores } = createQaScoreUseCases({ readQaScores });
