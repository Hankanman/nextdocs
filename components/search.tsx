"use client";

import { useState, useEffect } from "react";
import { Command, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import Link from "next/link";
import MiniSearch from "minisearch";

interface SearchResult {
  id: string;
}

export function Search() {
  const [index, setIndex] = useState<MiniSearch<SearchResult> | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    fetch("/search-index.json")
      .then((r) => r.text())
      .then((jsonString) => {
        const searchIndex = MiniSearch.loadJSON<SearchResult>(jsonString, {
          fields: ["text"],
          storeFields: ["id"]
        });
        setIndex(searchIndex);
      });
  }, []);

  function onInput(q: string) {
    if (!q || !index) {
      setResults([]);
      return;
    }
    const out = index.search(q).slice(0, 10) as SearchResult[];
    setResults(out);
  }

  return (
    <Command>
      <CommandInput placeholder="Search…" onValueChange={onInput} />
      {results.length > 0 && (
        <CommandGroup heading="Results">
          {results.map((r) => (
            <CommandItem key={r.id} asChild>
              <Link href={`/${r.id}`}>{r.id}</Link>
            </CommandItem>
          ))}
        </CommandGroup>
      )}
    </Command>
  );
}
