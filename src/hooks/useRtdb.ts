import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "../firebase";

export function useRtdbList<T extends { id: string }>(path: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const r = ref(db, path);
    const unsub = onValue(r, (snap) => {
      const val = snap.val() as Record<string, Omit<T, "id">> | null;
      const list: T[] = val
        ? Object.entries(val).map(([id, v]) => ({ id, ...(v as object) } as T))
        : [];
      setItems(list);
      setLoading(false);
    });
    return () => unsub();
  }, [path]);
  return { items, loading };
}
