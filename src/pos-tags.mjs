export const posOptions = [
  { value: "garanti:bonus", label: "Garanti Bonus" },
  { value: "yapikredi:world", label: "Yapı Kredi World" },
  { value: "akbank:axess", label: "Akbank Axess" },
];
export const posLabel = (value) =>
  posOptions.find((o) => o.value === value)?.label ||
  value.replace(/^custom:/, "");
export const posKey = (value) =>
  value.trim().replace(/\s+/gu, " ").toLocaleLowerCase("tr");
export function posSuggestions(parties = []) {
  const result = new Map(posOptions.map((o) => [posKey(o.label), o]));
  for (const party of parties)
    for (const value of party.pos_programs || []) {
      const label = posLabel(value),
        key = posKey(label);
      if (!result.has(key)) result.set(key, { value, label });
    }
  return [...result.values()];
}
