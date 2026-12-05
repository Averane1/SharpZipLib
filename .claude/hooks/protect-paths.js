#!/usr/bin/env node
// PreToolUse hook: stops AI agents from editing release/CI plumbing, signing keys,
// or their own guardrails. Humans can still edit these files normally.
// Input: hook JSON on stdin. Output: a "deny" decision with a reason, or nothing.

const path = require("path");

const PROTECTED = [
  { pattern: /^appveyor\.yml(\.old)?$/, why: "legacy CI config" },
  { pattern: /^\.github\/workflows\/release\.yml$/, why: "release workflow" },
  { pattern: /^tools\//, why: "build and release scripts" },
  { pattern: /^assets\/.*\.snk$/, why: "strong-name signing key" },
  { pattern: /^\.claude\/settings\.json$/, why: "the agent's own permission rules" },
  { pattern: /^\.claude\/hooks\//, why: "the agent's own guardrail hooks" },
];

let raw = "";
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0); // not our concern; let Claude Code handle malformed input
  }

  const filePath = input?.tool_input?.file_path || input?.tool_input?.notebook_path;
  if (!filePath) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rel = path.relative(root, path.resolve(root, filePath)).split(path.sep).join("/");
  if (rel.startsWith("..")) process.exit(0); // outside the repo

  const hit = PROTECTED.find((p) => p.pattern.test(rel));
  if (!hit) process.exit(0);

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          `${rel} is protected (${hit.why}). Agents may not edit it; ` +
          "explain the change you need and ask a human to make it.",
      },
    })
  );
});
