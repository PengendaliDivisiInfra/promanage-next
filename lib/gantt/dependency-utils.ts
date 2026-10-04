// ============================================================================
// DEPENDENCY UTILITIES (Fase 4.A2)
// Parse string dependencies dengan format baru: "T5" (FS) atau "T5:SS", "T5:FF", "T5:SF"
// ============================================================================

export type DependencyType = 'FS' | 'SS' | 'FF' | 'SF';

export interface ParsedDependency {
  code: string;
  type: DependencyType;
}

const DEP_REGEX = /^([A-Za-z0-9._-]+)(?::(FS|SS|FF|SF))?$/;

/**
 * Parse dependency string.
 * - "T5"     -> { code: "T5", type: "FS" } (default FS, backward compatible)
 * - "T5:SS"  -> { code: "T5", type: "SS" }
 * - "T5:FF"  -> { code: "T5", type: "FF" }
 * - "T5:SF"  -> { code: "T5", type: "SF" }
 */
export function parseDependency(raw: string): ParsedDependency | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = trimmed.match(DEP_REGEX);
  if (!match) return null;
  return {
    code: match[1],
    type: (match[2] as DependencyType) || 'FS',
  };
}

/**
 * Serialize dependency kembali ke string untuk disimpan di tasks.dependencies
 */
export function serializeDependency(dep: ParsedDependency): string {
  return dep.type === 'FS' ? dep.code : `${dep.code}:${dep.type}`;
}

/**
 * Parse array dependencies (untuk scheduler / Gantt rendering)
 */
export function parseDependencyList(raw: string[] | null | undefined): ParsedDependency[] {
  if (!raw || raw.length === 0) return [];
  const result: ParsedDependency[] = [];
  for (const r of raw) {
    const parsed = parseDependency(r);
    if (parsed) result.push(parsed);
  }
  return result;
}

/**
 * Label human-readable untuk legend / tooltip
 */
export const DEP_LABEL: Record<DependencyType, string> = {
  FS: 'Finish to Start',
  SS: 'Start to Start',
  FF: 'Finish to Finish',
  SF: 'Start to Finish',
};

/**
 * Warna stroke SVG untuk dependency line
 */
export const DEP_COLOR: Record<DependencyType, string> = {
  FS: '#94a3b8',  // slate-400
  SS: '#3b82f6',  // blue-500
  FF: '#10b981',  // emerald-500
  SF: '#f59e0b',  // amber-500
};