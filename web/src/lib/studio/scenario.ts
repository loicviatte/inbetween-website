// Which demo scenario is active. Server only: reads the cookie that src/proxy.ts sets
// from ?demo=free|pro|new. Goes away when real data is wired.

import { cookies } from "next/headers";
import { DEFAULT_SCENARIO, DEMO_COOKIE, DEMO_SCENARIOS, DEMO_SPEND_COOKIE } from "./constants";
import type { DemoScenario } from "./types";

export function parseScenario(value: string | undefined | null): DemoScenario | null {
  return DEMO_SCENARIOS.includes(value as DemoScenario) ? (value as DemoScenario) : null;
}

/** Demo only: true when ?spend=unset was used. */
export async function isSpendUnset(): Promise<boolean> {
  const store = await cookies();
  return store.get(DEMO_SPEND_COOKIE)?.value === "unset";
}

export async function getScenario(): Promise<DemoScenario> {
  const store = await cookies();
  return parseScenario(store.get(DEMO_COOKIE)?.value) ?? DEFAULT_SCENARIO;
}
