import { Link } from "@tanstack/react-router";
import { Construction } from "lucide-react";

type Props = { title: string; description: string };

export function ComingSoon({ title, description }: Props) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-[1400px] items-center px-6">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ai-soft text-ai">
          <Construction className="h-5 w-5" />
        </div>
        <h1 className="mt-5 text-[22px] font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center justify-center rounded-md bg-foreground px-3.5 py-2 text-[12px] font-semibold text-background hover:opacity-90"
        >
          Back to Today
        </Link>
      </div>
    </main>
  );
}
