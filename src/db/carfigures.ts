// SPDX-License-Identifier: GPL-3.0-or-later
// SPDX-FileCopyrightText: Nexxus Drako Multimedia
import { factorySpec } from '../sim/carDraw';
import { all } from './entries';
import type { Database } from './sql';

/**
 * The factory power and weight of a car made now. `drawn` is false, with the model's own figures,
 * in a career from before model years differed.
 */
export function stockFigures(
  db: Database,
  model: { stableId: string; tier: string; ps: number; kerbKg: number },
  year: number,
): { ps: number; kerbKg: number; drawn: boolean } {
  const career = all(db, 'SELECT master_seed, spec_draw FROM career')[0]!;
  if (career.spec_draw !== 1) return { ps: model.ps, kerbKg: model.kerbKg, drawn: false };
  const spec = factorySpec(
    career.master_seed as string,
    { id: model.stableId, tier: model.tier, ps: model.ps, kerbKg: model.kerbKg },
    year,
  );
  return { ...spec, drawn: true };
}
