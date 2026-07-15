import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { QuickAddModal } from "./quick-add-modal";

export function TasksShortcuts() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const lastG = useRef(0);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditable =
        tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable || tag === "SELECT";
      if (isEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === "g") {
        lastG.current = Date.now();
        return;
      }
      if (key === "t") {
        // G then T -> /tasks
        if (Date.now() - lastG.current < 800) {
          e.preventDefault();
          lastG.current = 0;
          navigate({ to: "/tasks" });
          return;
        }
        // T -> quick add
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [navigate]);

  return <QuickAddModal open={open} onClose={() => setOpen(false)} />;
}
