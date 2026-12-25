"use client";

import { useMemo, useState } from "react";
import { useDemoUser } from "@/lib/demo/demo-user-context";

export function PortalAcademy() {
  const { learning, advanceCourseLesson } = useDemoUser();
  const [view, setView] = useState<"overview" | "discovery" | "lesson">("overview");
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("All");
  const [activeCourseId, setActiveCourseId] = useState<string>(
    learning.courses[0]?.id ?? "",
  );
  const [lessonIndex, setLessonIndex] = useState(0);

  const activeCourse =
    learning.courses.find((c) => c.id === activeCourseId) ?? learning.courses[0];

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return learning.courses.filter((c) => {
      if (tierFilter !== "All" && c.status !== tierFilter) return false;
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [learning.courses, search, tierFilter]);

  return (
    <div data-testid="portal-academy" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-nx-border-strong bg-nx-surface p-0.5 text-[11.5px]">
          {(
            [
              ["overview", "Overview"],
              ["discovery", "Course Discovery"],
              ["lesson", "Learning Interface"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`cursor-pointer rounded-full px-3.5 py-1 ${
                view === id
                  ? "bg-nx-accent font-semibold text-nx-accent-contrast"
                  : "text-nx-text-secondary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-nx-accent">
          Overall Progress: {learning.overallProgressPercentage}% ({learning.completedLessons}/{learning.totalLessons} lessons)
        </span>
      </div>

      {view === "overview" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {learning.courses.map((course) => {
            const pct = Math.round(
              (course.completedLessons / course.totalLessons) * 100,
            );
            return (
              <div
                key={course.id}
                className="rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase text-nx-accent">
                    {course.status}
                  </span>
                  <span className="font-mono text-[11px] text-nx-text-muted">
                    {pct}%
                  </span>
                </div>
                <h3 className="mt-1 font-heading text-[15px] font-semibold">
                  {course.title}
                </h3>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-nx-surface-elevated">
                  <div
                    className="h-full rounded-full bg-nx-accent"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[11px] text-nx-text-secondary">
                    {course.completedLessons} / {course.totalLessons} lessons
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCourseId(course.id);
                      setLessonIndex(
                        Math.min(course.completedLessons, course.totalLessons - 1),
                      );
                      setView("lesson");
                    }}
                    className="cursor-pointer rounded-full border border-nx-accent/55 px-3 py-1 text-[11px] font-medium text-nx-accent hover:bg-nx-accent/15"
                  >
                    Continue Learning
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {view === "discovery" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              aria-label="Search academy courses"
              className="h-9 flex-1 rounded-full border border-nx-border-strong bg-nx-surface px-4 text-[12.5px] sm:max-w-xs"
            />
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              aria-label="Filter by difficulty"
              className="h-9 rounded-full border border-nx-border-strong bg-nx-surface px-3 text-[12px]"
            >
              <option value="All">All Tiers</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Pro">Pro</option>
              <option value="Master">Master</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-4"
              >
                <span className="font-mono text-[10px] uppercase text-nx-accent">
                  {course.status} · ~{course.totalLessons * 12} min
                </span>
                <h3 className="mt-1 font-heading text-[15px] font-semibold">
                  {course.title}
                </h3>
                <p className="mt-1 text-[12px] text-nx-text-secondary">
                  Instructor: NEXORA Curriculum Team · {course.totalLessons} structured lessons.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCourseId(course.id);
                    setLessonIndex(0);
                    setView("lesson");
                  }}
                  className="mt-3 cursor-pointer rounded-full bg-nx-accent px-3.5 py-1 text-[11.5px] font-semibold text-nx-accent-contrast"
                >
                  Open Course
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {view === "lesson" && activeCourse ? (
        <div className="grid gap-5 lg:grid-cols-[0.8fr_1.4fr]">
          <div className="space-y-1.5 rounded-2xl border border-nx-border/75 bg-nx-surface/60 p-4">
            <p className="font-mono text-[10px] uppercase text-nx-text-muted">
              Curriculum · {activeCourse.title}
            </p>
            {Array.from({ length: activeCourse.totalLessons }, (_, idx) => {
              const completed = idx < activeCourse.completedLessons;
              const current = idx === lessonIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLessonIndex(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] ${
                    current
                      ? "bg-nx-accent/15 font-semibold text-nx-accent"
                      : "text-nx-text-secondary hover:bg-nx-surface-elevated"
                  }`}
                >
                  <span>Lesson {idx + 1}: Core Pattern {idx + 1}</span>
                  <span className="font-mono text-[10px]">
                    {completed ? "Done" : "Pending"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-4 rounded-2xl border border-nx-border/75 bg-nx-surface/65 p-5">
            <span className="font-mono text-[10px] uppercase text-nx-accent">
              {activeCourse.status} · Lesson {lessonIndex + 1} of {activeCourse.totalLessons}
            </span>
            <h2 className="font-heading text-lg font-semibold">
              {activeCourse.title} — Module {lessonIndex + 1}
            </h2>
            <div className="rounded-xl border border-nx-border/70 bg-nx-bg/70 p-4 text-[12.5px] leading-relaxed text-nx-text-secondary">
              Interactive Lesson Preview (Frontend Demo): Structure your prompt with explicit role, constraints, output format, and verification criteria before iterating.
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={lessonIndex === 0}
                  onClick={() => setLessonIndex((i) => Math.max(0, i - 1))}
                  className="cursor-pointer rounded-full border border-nx-border-strong px-3.5 py-1.5 text-[11.5px] disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={lessonIndex >= activeCourse.totalLessons - 1}
                  onClick={() =>
                    setLessonIndex((i) =>
                      Math.min(activeCourse.totalLessons - 1, i + 1),
                    )
                  }
                  className="cursor-pointer rounded-full border border-nx-border-strong px-3.5 py-1.5 text-[11.5px] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
              <button
                type="button"
                onClick={() => advanceCourseLesson(activeCourse.id)}
                disabled={activeCourse.completedLessons >= activeCourse.totalLessons}
                className="cursor-pointer rounded-full bg-nx-accent px-4 py-1.5 text-[11.5px] font-semibold text-nx-accent-contrast disabled:opacity-50"
              >
                {activeCourse.completedLessons >= activeCourse.totalLessons
                  ? "Course Completed"
                  : "Mark Lesson Complete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
