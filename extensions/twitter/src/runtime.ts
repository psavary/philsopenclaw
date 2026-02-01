import type { OpenClawRuntime } from "openclaw/plugin-sdk";

let runtime: OpenClawRuntime | undefined;

export function setTwitterRuntime(rt: OpenClawRuntime) {
  runtime = rt;
}

export function getTwitterRuntime(): OpenClawRuntime {
  if (!runtime) {
    throw new Error("Twitter runtime not set");
  }
  return runtime;
}