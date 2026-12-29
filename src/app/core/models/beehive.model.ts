export interface Queen {
  year: number;
}

/** One move of a hive between apiaries. The apiary it left may since have been deleted. */
export interface BeehiveMove {
  fromApiaryId: number | null;
  fromApiaryName: string | null;
  /** `YYYY-MM-DD`. */
  movedAt: string;
}

/**
 * A hive is known by its number — never a name. The number is an integer ≥ 1
 * and the hive's own across the whole team, so it goes with the hive when the
 * hive moves to another apiary; the API numbers new hives itself (the team's
 * highest + 1).
 */
export interface Beehive {
  id: number;
  uuid: string;
  number: number;
  apiaryId: number;
  queen: Queen | null;
  /** How the hive came to the apiary it stands in, when it was moved there; null for one never moved. */
  lastMove: BeehiveMove | null;
  /**
   * Past the team's plan: it can be seen, exported and deleted but takes no
   * new record until the team moves up a plan or removes a hive.
   */
  readOnly: boolean;
}

/** "Beehive 12" — how every page names a hive. */
export function beehiveLabel(hive: Pick<Beehive, 'number'>): string {
  return `Beehive ${hive.number}`;
}

/** "#12" — where space is tight: a table cell under a "Beehive" header. */
export function beehiveTag(hive: Pick<Beehive, 'number'>): string {
  return `#${hive.number}`;
}

/** Hive lists read in number order, an apiary's hives together. */
export function compareBeehives(a: Beehive, b: Beehive): number {
  return a.apiaryId - b.apiaryId || a.number - b.number || a.id - b.id;
}
