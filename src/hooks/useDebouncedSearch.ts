import { useEffect, useState } from "react";
export function useDebouncedSearch(delay = 350) {
  const [search, setSearch] = useState("");
  const [applied, setApplied] = useState({ term: "", page: 1 });
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setApplied((previous) =>
          previous.term === search.trim()
            ? previous
            : { term: search.trim(), page: 1 },
        ),
      delay,
    );
    return () => clearTimeout(timer);
  }, [search, delay]);
  function setPage(page: number) {
    setApplied((previous) => ({ ...previous, page }));
  }
  function reset() {
    setSearch("");
    setApplied({ term: "", page: 1 });
  }
  return {
    search,
    setSearch,
    term: applied.term,
    page: applied.page,
    setPage,
    reset,
  };
}
