import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createInitialTasks,
  newId,
  type Task,
  type TaskSource,
  type TaskEntityType,
  type TaskTag,
  type HandoffTrigger,
  type HandbackData,
} from "@/lib/tasks-data";

type CreateInput = {
  title: string;
  dueAt?: string;
  source?: TaskSource;
  createdBy?: string;
  assignedTo: string;
  entityType?: TaskEntityType;
  entityId?: string;
  entitySnapshot?: { name: string; subtext?: string };
  notes?: string;
  tags?: TaskTag[];
};

type Ctx = {
  tasks: Task[];
  addTask: (t: CreateInput) => Task;
  addHandoff: (input: {
    conversationId: string;
    leadId?: string;
    customerName: string;
    customerSubtext?: string;
    trigger: HandoffTrigger;
    assignedTo: string;
    createdBy: string;
    title?: string;
  }) => Task;
  returnHandoff: (id: string, handback: HandbackData | null, returnedBy: string) => void;
  toggleComplete: (id: string) => void;
  snooze: (id: string, untilIso?: string) => void;
  remove: (id: string) => void;
  reassign: (id: string, userId: string) => void;
  update: (id: string, patch: Partial<Task>) => void;
  archive: (id: string) => void;
  unarchive: (id: string) => void;
  archiveMany: (ids: string[]) => void;
  unarchiveMany: (ids: string[]) => void;
  /** Tasks just created — flagged so UI can play a glow once. */
  recentlyCreatedIds: Set<string>;
  consumeRecent: (id: string) => void;
};

const TasksCtx = createContext<Ctx | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [recent, setRecent] = useState<Set<string>>(new Set());

  useEffect(() => {
    setTasks(createInitialTasks());
  }, []);

  const addTask = useCallback((t: CreateInput): Task => {
    const now = new Date().toISOString();
    const task: Task = {
      id: newId(),
      title: t.title,
      notes: t.notes,
      status: "open",
      source: t.source ?? "self",
      createdBy: t.createdBy ?? t.assignedTo,
      assignedTo: t.assignedTo,
      dueAt: t.dueAt,
      entityType: t.entityType,
      entityId: t.entityId,
      entitySnapshot: t.entitySnapshot,
      tags: t.tags,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [task, ...prev]);
    setRecent((prev) => {
      const next = new Set(prev);
      next.add(task.id);
      return next;
    });
    // auto-clear recent flag after 1.5s
    setTimeout(() => {
      setRecent((prev) => {
        const next = new Set(prev);
        next.delete(task.id);
        return next;
      });
    }, 1500);
    return task;
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === "completed" ? "open" : "completed",
              completedAt: t.status === "completed" ? undefined : new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : t,
      ),
    );
  }, []);

  const snooze = useCallback((id: string, untilIso?: string) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    const until = untilIso ?? tomorrow.toISOString();
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: "snoozed",
              snoozedUntil: until,
              dueAt: until,
              updatedAt: new Date().toISOString(),
            }
          : t,
      ),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reassign = useCallback((id: string, userId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, assignedTo: userId, updatedAt: new Date().toISOString() } : t,
      ),
    );
  }, []);

  const update = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t)),
    );
  }, []);

  const archive = useCallback((id: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, archivedAt: now, updatedAt: now } : t)),
    );
  }, []);

  const unarchive = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, archivedAt: undefined, updatedAt: new Date().toISOString() } : t,
      ),
    );
  }, []);

  const archiveMany = useCallback((ids: string[]) => {
    const now = new Date().toISOString();
    const set = new Set(ids);
    setTasks((prev) =>
      prev.map((t) => (set.has(t.id) ? { ...t, archivedAt: now, updatedAt: now } : t)),
    );
  }, []);

  const unarchiveMany = useCallback((ids: string[]) => {
    const now = new Date().toISOString();
    const set = new Set(ids);
    setTasks((prev) =>
      prev.map((t) => (set.has(t.id) ? { ...t, archivedAt: undefined, updatedAt: now } : t)),
    );
  }, []);

  const addHandoff = useCallback(
    (input: {
      conversationId: string;
      leadId?: string;
      customerName: string;
      customerSubtext?: string;
      trigger: HandoffTrigger;
      assignedTo: string;
      createdBy: string;
      title?: string;
    }): Task => {
      const now = new Date().toISOString();
      const task: Task = {
        id: newId(),
        kind: "handoff",
        title: input.title ?? `${input.customerName} — handoff`,
        status: "open",
        source: input.trigger === "ai_initiated" ? "sofia" : "self",
        createdBy: input.createdBy,
        assignedTo: input.assignedTo,
        conversationId: input.conversationId,
        entityType: "conversation",
        entityId: input.leadId ?? input.conversationId,
        entitySnapshot: { name: input.customerName, subtext: input.customerSubtext },
        handoffTrigger: input.trigger,
        handoffStatus: "active",
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => {
        // Avoid duplicate active handoff for same conversation
        if (
          prev.some(
            (t) =>
              t.kind === "handoff" &&
              t.conversationId === input.conversationId &&
              t.handoffStatus !== "returned",
          )
        ) {
          return prev;
        }
        return [task, ...prev];
      });
      setRecent((prev) => new Set(prev).add(task.id));
      setTimeout(() => {
        setRecent((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
      }, 1500);
      return task;
    },
    [],
  );

  const returnHandoff = useCallback(
    (id: string, handback: HandbackData | null, returnedBy: string) => {
      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id && t.kind === "handoff"
            ? {
                ...t,
                handoffStatus: "returned",
                handback: handback ?? undefined,
                returnedAt: now,
                returnedBy,
                status: "completed",
                completedAt: now,
                updatedAt: now,
              }
            : t,
        ),
      );
    },
    [],
  );

  const consumeRecent = useCallback((id: string) => {
    setRecent((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      tasks,
      addTask,
      addHandoff,
      returnHandoff,
      toggleComplete,
      snooze,
      remove,
      reassign,
      update,
      archive,
      unarchive,
      archiveMany,
      unarchiveMany,
      recentlyCreatedIds: recent,
      consumeRecent,
    }),
    [
      tasks,
      addTask,
      addHandoff,
      returnHandoff,
      toggleComplete,
      snooze,
      remove,
      reassign,
      update,
      archive,
      unarchive,
      archiveMany,
      unarchiveMany,
      recent,
      consumeRecent,
    ],
  );

  return <TasksCtx.Provider value={value}>{children}</TasksCtx.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksCtx);
  if (!ctx) throw new Error("useTasks must be used within TasksProvider");
  return ctx;
}
