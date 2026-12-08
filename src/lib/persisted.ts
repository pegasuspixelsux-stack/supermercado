"use client";

import { useSyncExternalStore } from "react";

/**
 * Valor compartido guardado en localStorage y sincronizado entre pestañas.
 * Es la única capa de datos: al conectar un backend se reemplaza aquí.
 */
export function persisted<T>(key: string, initial: T) {
  const storageKey = `supermercado-demo:v1:${key}`;
  const listeners = new Set<() => void>();
  let cache: { value: T } | null = null;

  function get(): T {
    if (!cache) {
      try {
        const raw = localStorage.getItem(storageKey);
        cache = { value: raw === null ? initial : (JSON.parse(raw) as T) };
      } catch {
        cache = { value: initial };
      }
    }
    return cache.value;
  }

  /** Devuelve false si el valor no se pudo guardar de forma permanente. */
  function set(next: T | ((current: T) => T)): boolean {
    let saved = true;
    const value = typeof next === "function" ? (next as (current: T) => T)(get()) : next;
    cache = { value };
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Sin almacenamiento disponible: el valor vive solo en memoria.
      saved = false;
    }
    listeners.forEach((notify) => notify());
    return saved;
  }

  function subscribe(notify: () => void) {
    listeners.add(notify);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return;
      cache = null;
      notify();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", onStorage);
    };
  }

  const useValue = () => useSyncExternalStore(subscribe, get, () => initial);

  return { get, set, useValue };
}

const noop = () => () => {};

/** false en el servidor y durante la hidratación: aún no se leyó localStorage. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
