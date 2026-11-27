// app/lib/knowledge/paths/index.ts
import { LearningPath } from "../../types/knowledge";
import { PHYSICS_LEARNING_PATHS } from "./physics";
import { SCHOOL_LEARNING_PATHS } from "./schoolPaths";

export * from "./physics";
export * from "./schoolPaths";

export const ALL_LEARNING_PATHS: LearningPath[] = [
  ...PHYSICS_LEARNING_PATHS,
  ...SCHOOL_LEARNING_PATHS,
];
