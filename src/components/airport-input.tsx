"use client";

import clsx from "clsx";
import { MapPin } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { AIRPORTS, ENABLED_ORIGIN_COUNTRIES, findAirport } from "@/lib/data/airports";
import { inputClass } from "./ui";

/** Accessible airport combobox: type a city or code, pick with mouse or arrow keys. */
export function AirportInput({
  id,
  value,
  onChange,
  originsOnly = false,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
  originsOnly?: boolean;
  placeholder: string;
}) {
  const listId = useId();
  const selected = findAirport(value);
  const [query, setQuery] = useState(selected ? `${selected.city} (${selected.code})` : "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const pool = originsOnly ? AIRPORTS.filter((a) => ENABLED_ORIGIN_COUNTRIES.includes(a.country)) : AIRPORTS;
    const q = query.trim().toLowerCase();
    if (!q || (selected && query === `${selected.city} (${selected.code})`)) return pool.slice(0, 8);
    return pool
      .filter((a) => a.code.toLowerCase().startsWith(q) || a.city.toLowerCase().includes(q) || a.country.toLowerCase() === q)
      .sort((a, b) => Number(b.code.toLowerCase() === q) - Number(a.code.toLowerCase() === q))
      .slice(0, 8);
  }, [query, originsOnly, selected]);

  const choose = (code: string) => {
    const airport = findAirport(code);
    if (!airport) return;
    onChange(airport.code);
    setQuery(`${airport.city} (${airport.code})`);
    setOpen(false);
  };

  return (
    <div className="relative">
      <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        ref={inputRef}
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${listId}-${matches[active].code}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        className={clsx(inputClass, "pl-9")}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
          if (value) onChange("");
        }}
        onFocus={(e) => {
          e.target.select();
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((i) => Math.min(i + 1, matches.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter" && open && matches[active]) {
            e.preventDefault();
            choose(matches[active].code);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {open && matches.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1.5 max-h-72 w-full overflow-auto rounded-xl border border-border bg-surface p-1 shadow-card"
        >
          {matches.map((airport, i) => (
            <li
              key={airport.code}
              id={`${listId}-${airport.code}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(airport.code);
              }}
              onMouseEnter={() => setActive(i)}
              className={clsx(
                "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm",
                i === active ? "bg-brand-soft" : "",
              )}
            >
              <span className="truncate">
                <span className="font-medium">{airport.city}</span>
                <span className="text-muted"> · {airport.country}</span>
              </span>
              <span className="font-mono text-xs font-semibold text-muted">{airport.code}</span>
            </li>
          ))}
        </ul>
      )}
      {originsOnly && (
        <span className="sr-only">For now, trips must start in the US or Canada.</span>
      )}
    </div>
  );
}
