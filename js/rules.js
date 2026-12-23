// Loads the published rules table and answers one query with the shared evaluator.
// The page, its assistant and the bridge frame all use this, so everyone gets the same answer.
import { evaluateSound, clock } from "./sound-rules.js";

export async function loadRules() {
  const res = await fetch(new URL("../data/rules.json", import.meta.url), { cache: "no-store" });
  if (!res.ok) throw new Error(`The rules table answered ${res.status}.`);
  return res.json();
}

export const QUERY_SCHEMA = {
  type: "object", additionalProperties: false, required: ["weekday", "use", "district", "residential"],
  properties: {
    weekday: { type: "string", enum: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], description: "The show's weekday." },
    use: { type: "string", enum: ["music_venue", "restaurant"], description: "music_venue, or restaurant for a venue tied to a restaurant use." },
    district: { type: "string", enum: ["citywide", "sixth_warehouse", "red_river"], description: "sixth_warehouse only for a venue of 600 or fewer people in the Sixth Street or Warehouse District." },
    residential: { type: "string", enum: ["over_600", "100_600", "under_100"], description: "Distance band to property zoned and used as residential, in feet." },
    start: { type: "string", maxLength: 10, description: "Optional show start, HH:MM." },
    end: { type: "string", maxLength: 10, description: "Optional end of amplified sound, HH:MM (00:30 = after midnight)." },
  },
};

export const RULES_DESCRIPTION = "Apply Austin City Code Chapter 9-2 to one outdoor show: returns the dBA limit (strictest that applies), the latest time for amplified sound that weekday, where sound is measured, any problem with the given start or end, and each applied section with its quoted text and source link. Unofficial digest; a venue's permit can be stricter. Changes nothing.";

export async function answer(query) {
  for (const key of ["start", "end"]) {
    if (query[key] !== undefined && !/^[0-2]?[0-9]:[0-5][0-9]$/.test(query[key])) return { ok: false, reason: `${key} must be HH:MM, such as 20:00.` };
  }
  const table = await loadRules();
  const r = evaluateSound(table, query);
  if (!r.ok) return r;
  return {
    ok: true, query, limitDbA: r.limitDbA, endsAt: r.endsAt, endsAtText: r.endsAtText, prohibited: r.prohibited,
    measuredAt: `${table.measurement.point} (${table.measurement.section})`, weighting: "A-weighted (dBA)",
    problems: r.problems, applied: r.applied,
    permitCanBeStricter: "§ 9-2-30(A): a condition on an outdoor music venue permit can set a stricter limit.",
    notModelled: table.not_modelled, unofficial: table.unofficial, earliestStart: clock(table.earliest_start.time),
  };
}
