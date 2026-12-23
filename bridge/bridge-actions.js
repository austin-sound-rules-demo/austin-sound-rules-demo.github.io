// What Austin Sound Rules shares with other agent sites: the public rules lookup, for every site ("*").
import { QUERY_SCHEMA, RULES_DESCRIPTION, answer } from "../js/rules.js";

export function registerActions(actions) {
  actions.register({ name: "get_sound_rules", description: RULES_DESCRIPTION, effect: "read", availability: "bridge", callerOrigins: ["*"], inputSchema: QUERY_SCHEMA, execute: answer });
}
