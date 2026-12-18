// Groups `items` by the key `keyOf` returns. Keeps insertion order.
export function groupBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) {
    const key = keyOf(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}

// { key: number of items } for the key `keyOf` returns.
export function countBy(items, keyOf) {
  return Object.fromEntries([...groupBy(items, keyOf)].map(([key, list]) => [key, list.length]));
}
