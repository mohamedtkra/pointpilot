"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Balance } from "@/lib/types";

/** The points wallet lives only in the user's browser in the prototype: no accounts, no logins. */
const KEY = "pp.wallet.v1";
const EVENT = "pp-wallet-change";
const EMPTY: Balance[] = [];

let cachedRaw: string | null = null;
let cachedValue: Balance[] = EMPTY;

function read(): Balance[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Balance[]) : EMPTY;
    cachedValue = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(balances: Balance[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(balances));
  } catch {
    // Private mode or blocked storage: the wallet works for this page view only.
    cachedRaw = JSON.stringify(balances);
    cachedValue = balances;
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useWallet() {
  const balances = useSyncExternalStore(subscribe, read, () => EMPTY);

  const upsert = useCallback((balance: Balance) => {
    const others = read().filter((b) => b.programId !== balance.programId);
    write([...others, balance]);
  }, []);

  const remove = useCallback((programId: string) => {
    write(read().filter((b) => b.programId !== programId));
  }, []);

  return { balances, upsert, remove };
}

export function daysSince(iso: string): number {
  return Math.floor((Date.now() - Date.parse(iso)) / 864e5);
}
