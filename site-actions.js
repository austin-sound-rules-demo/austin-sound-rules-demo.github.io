// Austin Sound Rules page action. The same read is shared with other sites in bridge/bridge-actions.js.
import { QUERY_SCHEMA, RULES_DESCRIPTION, answer } from "./js/rules.js";

export function registerActions(actions) {
  actions.register({ name: "get_sound_rules", description: RULES_DESCRIPTION, effect: "read", inputSchema: QUERY_SCHEMA, execute: answer });
}
