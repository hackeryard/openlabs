// app/lib/knowledge/formulas/index.ts
import { FormulaEntity } from "../../types/knowledge";
import { KINEMATICS_FORMULAS } from "./kinematics";
import { SCHOOL_EXPANSION_FORMULAS } from "./schoolFormulas";

export * from "./kinematics";
export * from "./schoolFormulas";

export const ALL_FORMULAS: FormulaEntity[] = [
  ...KINEMATICS_FORMULAS,
  ...SCHOOL_EXPANSION_FORMULAS,
];

export const FORMULAS_BY_ID = new Map<string, FormulaEntity>(
  ALL_FORMULAS.map((f) => [f.id, f])
);
