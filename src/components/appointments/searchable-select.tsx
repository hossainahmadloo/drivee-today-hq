import { useState, type ReactNode } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface SearchableOption {
  value: string;
  label: string;
  hint?: string;
}

export interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Allow free-form input not in the option list. */
  allowCustom?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No matches.",
  allowCustom = false,
  icon,
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = options.find((o) => o.value === value);
  const display = selected?.label ?? value;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "relative flex h-9 w-full items-center justify-between gap-2 rounded-md border border-border bg-card px-3 text-left text-[12.5px] text-foreground outline-none transition-colors hover:bg-muted focus:border-ai/40 focus:ring-1 focus:ring-ai/30",
            icon && "pl-8",
            className,
          )}
        >
          {icon && (
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground">
              {icon}
            </span>
          )}
          <span className={cn("truncate", !display && "text-muted-foreground")}>
            {display || placeholder}
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
        sideOffset={4}
      >
        <Command shouldFilter={!allowCustom}>
          <CommandInput placeholder={searchPlaceholder} value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>
              {allowCustom && query ? (
                <button
                  type="button"
                  onClick={() => {
                    onChange(query);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="w-full px-3 py-2 text-left text-[12.5px] hover:bg-muted"
                >
                  Use “{query}”
                </button>
              ) : (
                <span className="block px-3 py-2 text-[12.5px] text-muted-foreground">
                  {emptyText}
                </span>
              )}
            </CommandEmpty>
            <CommandGroup>
              {(allowCustom
                ? options.filter((o) =>
                    `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(query.toLowerCase()),
                  )
                : options
              ).map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={`${opt.label} ${opt.hint ?? ""}`}
                  onSelect={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] text-foreground">{opt.label}</div>
                    {opt.hint && (
                      <div className="truncate text-[10.5px] text-muted-foreground">{opt.hint}</div>
                    )}
                  </div>
                  <Check
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      value === opt.value ? "opacity-100 text-ai" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
