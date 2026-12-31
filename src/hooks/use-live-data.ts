"use client";

import { useEffect, useState } from "react";
import { catalog as demoCatalog, type Course } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/client";
import { listCourses, listMaterials, type DbMaterial } from "@/lib/supabase/queries";

export type LiveData = {
  courses: Course[];
  materials: DbMaterial[];
  loading: boolean;
  error: string;
  connected: boolean;
};

/** Live Supabase catalog with offline-first demo fallback when keys are absent or unreachable. */
export function useLiveData(): LiveData {
  const [courses, setCourses] = useState<Course[]>(demoCatalog);
  const [materials, setMaterials] = useState<DbMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const client = createClient();
    if (!client) return;
    let active = true;
    setLoading(true);

    Promise.all([
      listCourses(client),
      listMaterials(client, { verified: true }),
    ])
      .then(([dbCourses, dbMaterials]) => {
        if (!active) return;
        const demoByCode = new Map(demoCatalog.map(c => [c.code, c]));
        const liveCourses: Course[] = dbCourses.map(c => {
          const demo = demoByCode.get(c.code);
          return {
            id: c.id,
            code: c.code,
            title: c.title,
            units: c.units,
            level: c.level,
            semester: c.semester,
            school: c.departments?.schools?.code ?? demo?.school ?? "All",
            cbt: demo?.cbt ?? false,
          };
        });
        // Keep starter courses visible alongside live ones until the catalog is fully imported.
        const merged = new Map(liveCourses.map(c => [c.code, c]));
        for (const demo of demoCatalog) if (!merged.has(demo.code)) merged.set(demo.code, demo);
        setCourses([...merged.values()]);
        setMaterials(dbMaterials);
        setConnected(true);
        setError("");
      })
      .catch(e => {
        if (!active) return;
        setCourses(demoCatalog);
        setError(e instanceof Error ? e.message : "Could not load live catalog; showing offline starter data.");
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, []);

  return { courses, materials, loading, error, connected };
}
