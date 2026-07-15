import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  action?: ReactNode;
  titleAdornment?: ReactNode;
  children: ReactNode;
};

export function SettingsSection({ title, description, action, titleAdornment, children }: Props) {
  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[22px] font-semibold tracking-tight text-foreground">{title}</h2>
            {titleAdornment}
          </div>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      <div>{children}</div>
    </div>
  );
}
