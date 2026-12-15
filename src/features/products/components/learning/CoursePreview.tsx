"use client";

import { createContext, useContext } from "react";

export type PreviewPath = "teacher" | "organization";
const PreviewContext = createContext<PreviewPath | null>(null);

export function CoursePreview({ path, children }: { path: PreviewPath; children: React.ReactNode }) {
  return <PreviewContext.Provider value={path}>{children}</PreviewContext.Provider>;
}

export function useCoursePreview() {
  return useContext(PreviewContext);
}
