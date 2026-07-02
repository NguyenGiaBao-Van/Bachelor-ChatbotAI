import { useMemo, useState } from "react";

type Extractor<T> = (item: T) => string | string[] | null | undefined;

const normalize = (value: string) => value.trim().toLowerCase();

const useKeywordFilter = <T>(items: T[], extractors: Extractor<T>[]) => {
  const [searchText, setSearchText] = useState("");

  const filteredItems = useMemo(() => {
    const keyword = normalize(searchText);

    if (!keyword) return items;

    return items.filter((item) =>
      extractors.some((extractor) => {
        const extracted = extractor(item);

        if (Array.isArray(extracted)) {
          return extracted.some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(keyword)
          );
        }

        return String(extracted ?? "")
          .toLowerCase()
          .includes(keyword);
      })
    );
  }, [items, extractors, searchText]);

  const resetSearch = () => setSearchText("");

  return {
    searchText,
    setSearchText,
    resetSearch,
    filteredItems,
    hasSearch: !!searchText.trim(),
  };
};

export default useKeywordFilter;
