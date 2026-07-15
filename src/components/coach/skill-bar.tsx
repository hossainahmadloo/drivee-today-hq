import type { Skill } from "@/lib/coach-data";
import { TrendingUp, Minus, ArrowDown } from "lucide-react";

export function SkillBar({ skill }: { skill: Skill }) {
  const TrendIcon = skill.trend === "up" ? TrendingUp : skill.trend === "down" ? ArrowDown : Minus;
  const trendColor =
    skill.trend === "up"
      ? "text-success"
      : skill.trend === "down"
        ? "text-destructive"
        : "text-muted-foreground";
  return (
    <div className="hover-lift rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-semibold">{skill.label}</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">{skill.summary}</div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`flex items-center gap-1 text-[11px] font-medium ${trendColor}`}>
            <TrendIcon className="h-3 w-3" />
            {skill.delta}
          </span>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`h-1.5 w-6 rounded-full ${i <= skill.level ? "bg-foreground" : "bg-muted"}`}
            />
          ))}
        </div>
        <span className="num text-[11px] text-muted-foreground">
          L{skill.level} · {skill.progress}% to L{Math.min(skill.level + 1, 5)}
        </span>
      </div>
    </div>
  );
}
