import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  Car,
  Eye,
  Send,
  Pencil,
  CheckCircle2,
  Facebook,
  Globe,
  Image as ImageIcon,
  Bold,
  Italic,
  List,
  Type,
  ChevronLeft,
  ChevronRight,
  Hash,
  Gauge,
  Truck,
  Fuel,
  Palette,
  Wrench,
  History,
  Sparkles,
  CircleDot,
  Clock,
  Flame,
  X,
  Star,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const Route = createFileRoute("/auto-marketing")({
  head: () => ({
    meta: [
      { title: "Auto Marketing · Drivee" },
      {
        name: "description",
        content:
          "Automate marketplace advertising across FB Marketplace, Craigslist, and Google Ads.",
      },
    ],
  }),
  component: AutoMarketingPage,
});

// ---------- mock data ----------
type ListingStatus = "active" | "pending" | "not-listed" | "sold" | "coming-soon";
type Platform = "fb" | "cl" | "g";
interface SoldTo {
  customerId: string;
  customerName: string;
  reviewRequested: boolean;
}
interface Vehicle {
  id: string;
  title: string;
  price: number;
  subtitle: string;
  status: ListingStatus;
  platforms: { fb?: ListingStatus; cl?: ListingStatus; g?: ListingStatus };
  vin: string;
  mileage: number;
  body: string;
  drivetrain: string;
  transmission: string;
  exterior: string;
  interior: string;
  engine: string;
  fuel: string;
  stock: string;
  year: number;
  make: string;
  model: string;
  daysListed: number;
  soldTo?: SoldTo;
}

interface Customer {
  id: string;
  name: string;
  email: string;
}
const CUSTOMERS: Customer[] = [
  { id: "c1", name: "Marcus Chen", email: "marcus.chen@email.com" },
  { id: "c2", name: "Sarah Williams", email: "sarah.w@email.com" },
  { id: "c3", name: "David Rodriguez", email: "drodriguez@email.com" },
  { id: "c4", name: "Emily Thompson", email: "ethompson@email.com" },
  { id: "c5", name: "James O'Connor", email: "jameso@email.com" },
  { id: "c6", name: "Aisha Patel", email: "apatel@email.com" },
  { id: "c7", name: "Robert Kim", email: "rkim@email.com" },
];

const VEHICLES: Vehicle[] = [
  {
    id: "v1",
    title: "2016 RAM 1500",
    price: 25997,
    subtitle: "Laramie 4x4 4dr Crew Cab 5.5 ft. SB Pickup",
    status: "sold",
    platforms: { fb: "not-listed", cl: "coming-soon", g: "coming-soon" },
    vin: "1C6RR7NT8GS161906",
    mileage: 96043,
    body: "Pickup Truck",
    drivetrain: "N/A",
    transmission: "Automatic 8-Speed",
    exterior: "Black",
    interior: "Beige",
    engine: "5.7L V12",
    fuel: "Gasoline",
    stock: "p1906",
    year: 2016,
    make: "RAM",
    model: "1500",
    daysListed: 12,
    soldTo: { customerId: "c1", customerName: "Marcus Chen", reviewRequested: true },
  },
  {
    id: "v2",
    title: "2016 GMC Sierra 2500HD",
    price: 36997,
    subtitle: "Denali Crew Cab",
    status: "pending",
    platforms: { fb: "pending", cl: "coming-soon" },
    vin: "1GT12UEY...",
    mileage: 78210,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 6-Speed",
    exterior: "White",
    interior: "Black",
    engine: "6.6L V8",
    fuel: "Diesel",
    stock: "p2210",
    year: 2016,
    make: "GMC",
    model: "Sierra 2500HD",
    daysListed: 3,
  },
  {
    id: "v3",
    title: "2015 GMC Sierra 1500",
    price: 22997,
    subtitle: "SLE Double Cab",
    status: "active",
    platforms: { fb: "active" },
    vin: "3GTU2UEC...",
    mileage: 102330,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 6-Speed",
    exterior: "Silver",
    interior: "Gray",
    engine: "5.3L V8",
    fuel: "Gasoline",
    stock: "p3301",
    year: 2015,
    make: "GMC",
    model: "Sierra 1500",
    daysListed: 18,
  },
  {
    id: "v4",
    title: "2015 GMC Sierra 1500",
    price: 24997,
    subtitle: "Crew Cab Standard Box",
    status: "active",
    platforms: { fb: "active", cl: "active" },
    vin: "3GTU2WEJ...",
    mileage: 89110,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 6-Speed",
    exterior: "Black",
    interior: "Black",
    engine: "5.3L V8",
    fuel: "Gasoline",
    stock: "p3409",
    year: 2015,
    make: "GMC",
    model: "Sierra 1500",
    daysListed: 35,
  },
  {
    id: "v5",
    title: "2018 Ford F-150",
    price: 25997,
    subtitle: "XLT SuperCrew 4x4",
    status: "active",
    platforms: { fb: "active" },
    vin: "1FTEW1EP...",
    mileage: 64200,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 10-Speed",
    exterior: "Blue",
    interior: "Gray",
    engine: "3.5L V6",
    fuel: "Gasoline",
    stock: "p4118",
    year: 2018,
    make: "Ford",
    model: "F-150",
    daysListed: 7,
  },
  {
    id: "v6",
    title: "2018 GMC Yukon XL",
    price: 22997,
    subtitle: "Denali 4WD",
    status: "pending",
    platforms: { fb: "pending" },
    vin: "1GKS2HKJ...",
    mileage: 110021,
    body: "SUV",
    drivetrain: "4WD",
    transmission: "Auto 10-Speed",
    exterior: "White",
    interior: "Tan",
    engine: "6.2L V8",
    fuel: "Gasoline",
    stock: "p4218",
    year: 2018,
    make: "GMC",
    model: "Yukon XL",
    daysListed: 5,
  },
  {
    id: "v7",
    title: "2011 Chevrolet Avalanche",
    price: 15997,
    subtitle: "LT 4WD Crew Cab",
    status: "active",
    platforms: { fb: "active" },
    vin: "3GNMCFE0...",
    mileage: 154300,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 6-Speed",
    exterior: "Black",
    interior: "Black",
    engine: "5.3L V8",
    fuel: "Gasoline",
    stock: "p1101",
    year: 2011,
    make: "Chevrolet",
    model: "Avalanche",
    daysListed: 42,
  },
  {
    id: "v8",
    title: "2019 Chevrolet Silverado 1500",
    price: 34997,
    subtitle: "LT Trail Boss Crew Cab",
    status: "active",
    platforms: { fb: "active", cl: "active" },
    vin: "3GCUYDED...",
    mileage: 58910,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 8-Speed",
    exterior: "Red",
    interior: "Black",
    engine: "5.3L V8",
    fuel: "Gasoline",
    stock: "p5119",
    year: 2019,
    make: "Chevrolet",
    model: "Silverado 1500",
    daysListed: 9,
  },
  {
    id: "v9",
    title: "2021 RAM 1500",
    price: 29997,
    subtitle: "Big Horn 4x4 Crew Cab",
    status: "not-listed",
    platforms: { fb: "not-listed" },
    vin: "1C6SRFFT...",
    mileage: 41200,
    body: "Pickup Truck",
    drivetrain: "4WD",
    transmission: "Auto 8-Speed",
    exterior: "Gray",
    interior: "Black",
    engine: "5.7L V8",
    fuel: "Gasoline",
    stock: "p6121",
    year: 2021,
    make: "RAM",
    model: "1500",
    daysListed: 0,
  },
];

const TEMPLATES = [
  { id: "standard", label: "Standard", desc: "Clean and professional" },
  { id: "detailed", label: "Detailed", desc: "Full specs with emojis" },
  { id: "minimal", label: "Minimal", desc: "Quick and concise" },
] as const;

// ---------- helpers ----------
function statusBadgeCls(s: ListingStatus) {
  switch (s) {
    case "active":
      return "bg-success/12 text-success";
    case "pending":
      return "bg-warning/15 text-warning";
    case "sold":
      return "bg-destructive/12 text-destructive";
    case "coming-soon":
      return "bg-muted text-muted-foreground";
    case "not-listed":
      return "bg-muted text-muted-foreground";
  }
}
function statusLabel(s: ListingStatus) {
  return s === "active"
    ? "Active"
    : s === "pending"
      ? "Pending"
      : s === "sold"
        ? "Sold"
        : s === "coming-soon"
          ? "Coming Soon"
          : "Not Listed";
}

// ---------- workflow keys (drive both counts strip and filter popover) ----------
const WORKFLOW_FILTERS = [
  { key: "all", label: "All Inventory" },
  { key: "active", label: "Active Listings" },
  { key: "pending", label: "Pending Review" },
  { key: "not-listed", label: "Not Listed" },
  { key: "sold", label: "Sold" },
] as const;
type WorkflowKey = (typeof WORKFLOW_FILTERS)[number]["key"];

// Inline filter chips
type AttentionFilter = "hot" | "stale" | null;
type BodyFilter = "all" | "Pickup Truck" | "SUV" | "Sedan";

// ---------- page ----------
function AutoMarketingPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(VEHICLES);
  const [workflow, setWorkflow] = useState<WorkflowKey>("all");
  const [view, setView] = useState<"Cars" | "Ads" | "AI Suggestions">("Cars");
  const [adsSubTab, setAdsSubTab] = useState<"All" | "Craigslist" | "Facebook">("Facebook");
  const [selectedId, setSelectedId] = useState<string>("v1");
  const [query, setQuery] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [soldOpen, setSoldOpen] = useState(false);
  const [adView, setAdView] = useState<"detail" | "spec">("detail");
  const [template, setTemplate] = useState<(typeof TEMPLATES)[number]["id"]>("standard");
  const [platformFilters, setPlatformFilters] = useState<Set<Platform>>(new Set());
  const [bodyFilter, setBodyFilter] = useState<BodyFilter>("all");
  const [attention, setAttention] = useState<AttentionFilter>(null);

  const selected = useMemo(
    () => vehicles.find((v) => v.id === selectedId) ?? vehicles[0],
    [selectedId, vehicles],
  );

  const counts = useMemo(() => {
    const c = {
      total: vehicles.length,
      active: 0,
      pending: 0,
      notListed: 0,
      sold: 0,
      activeFb: 0,
      activeCl: 0,
      activeG: 0,
      totalAds: 0,
    };
    for (const v of vehicles) {
      if (v.status === "active") c.active++;
      else if (v.status === "pending") c.pending++;
      else if (v.status === "not-listed") c.notListed++;
      else if (v.status === "sold") c.sold++;
      (["fb", "cl", "g"] as Platform[]).forEach((p) => {
        if (v.platforms[p] === "active") {
          c.totalAds++;
          if (p === "fb") c.activeFb++;
          else if (p === "cl") c.activeCl++;
          else c.activeG++;
        }
      });
    }
    return c;
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const q = query.toLowerCase();
    return vehicles.filter((v) => {
      const matchQ =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.vin.toLowerCase().includes(q) ||
        v.stock.toLowerCase().includes(q);
      const matchW = workflow === "all" ? true : v.status === workflow;
      const matchBody = bodyFilter === "all" ? true : v.body === bodyFilter;
      const matchPlat =
        platformFilters.size === 0
          ? true
          : [...platformFilters].some((p) => v.platforms[p] && v.platforms[p] !== "coming-soon");
      const matchAttn =
        attention === null
          ? true
          : attention === "hot"
            ? v.price >= 25000 && v.status === "active"
            : attention === "stale"
              ? v.daysListed >= 30 && v.status === "active"
              : true;
      return matchQ && matchW && matchBody && matchPlat && matchAttn;
    });
  }, [query, workflow, vehicles, bodyFilter, platformFilters, attention]);

  const togglePlatform = (p: Platform) => {
    setPlatformFilters((prev) => {
      const next = new Set(prev);
      if (next.has(p)) next.delete(p);
      else next.add(p);
      return next;
    });
  };

  const clearAll = () => {
    setBodyFilter("all");
    setPlatformFilters(new Set());
    setAttention(null);
    setQuery("");
  };
  const hasFilters =
    bodyFilter !== "all" || platformFilters.size > 0 || attention !== null || query.length > 0;

  const handleMarkSold = (customer: Customer, sendReview: boolean) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === selected.id
          ? {
              ...v,
              status: "sold" as ListingStatus,
              platforms: { fb: "not-listed", cl: "not-listed", g: "not-listed" },
              soldTo: {
                customerId: customer.id,
                customerName: customer.name,
                reviewRequested: sendReview,
              },
            }
          : v,
      ),
    );
    setSoldOpen(false);
    toast.success(`Marked sold to ${customer.name}`, {
      description: sendReview ? "Review request queued — customer will be notified." : undefined,
    });
  };

  return (
    <div className="relative h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-background">
      <div className="flex h-full min-h-0">
        {/* Inventory list */}
        <div className="relative flex h-full w-[360px] shrink-0 flex-col border-r border-border bg-surface/40">
          {/* Inventory counts strip — workflow filter + canonical source of truth */}
          <InventoryCounts counts={counts} workflow={workflow} onJump={(w) => setWorkflow(w)} />

          {/* Search + actionable filter */}
          <div className="px-3 pb-2 pt-3">
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex flex-1 items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  type="text"
                  placeholder="VIN, Stock, Title…"
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    className="rounded text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <FilterPopover
                workflow={workflow}
                setWorkflow={setWorkflow}
                platformFilters={platformFilters}
                togglePlatform={togglePlatform}
                bodyFilter={bodyFilter}
                setBodyFilter={setBodyFilter}
                attention={attention}
                setAttention={setAttention}
                onClear={clearAll}
                hasFilters={hasFilters}
              />
            </div>

            {/* Active filter pills — only when something is on */}
            {(platformFilters.size > 0 || bodyFilter !== "all" || attention !== null) && (
              <div className="mt-2 flex flex-wrap items-center gap-1">
                {[...platformFilters].map((p) => (
                  <ActivePill
                    key={p}
                    label={p === "fb" ? "Facebook" : p === "cl" ? "Craigslist" : "Google"}
                    onRemove={() => togglePlatform(p)}
                  />
                ))}
                {bodyFilter !== "all" && (
                  <ActivePill label={bodyFilter} onRemove={() => setBodyFilter("all")} />
                )}
                {attention === "hot" && (
                  <ActivePill label="Hot deals" onRemove={() => setAttention(null)} />
                )}
                {attention === "stale" && (
                  <ActivePill label="Stale 30d+" onRemove={() => setAttention(null)} />
                )}
                <button
                  onClick={clearAll}
                  className="ml-auto text-[11px] font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 border-t border-border px-3 py-2">
            {(["Cars", "Ads", "AI Suggestions"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setView(t)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  view === t
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                {t}
                {t === "AI Suggestions" && <Sparkles className="ml-1 inline h-3 w-3" />}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {filteredVehicles.map((v) => {
              const isSel = selectedId === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setSelectedId(v.id)}
                  className={cn(
                    "w-full border-b border-border px-3 py-3 text-left transition-colors",
                    isSel ? "bg-accent/50" : "hover:bg-muted/50",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                      <Car className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-semibold text-foreground">
                          {v.title}
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          ${(v.price / 1000).toFixed(1)}k
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {v.subtitle}
                      </div>
                      {v.soldTo && (
                        <div className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] text-muted-foreground">
                          <User className="h-3 w-3" /> Sold to {v.soldTo.customerName}
                          {v.soldTo.reviewRequested && <Star className="h-3 w-3 text-warning" />}
                        </div>
                      )}
                      <div className="mt-1.5 flex items-center gap-1">
                        <StageBadge label={statusLabel(v.status)} cls={statusBadgeCls(v.status)} />
                        {v.platforms.fb && <PlatformDot p="fb" s={v.platforms.fb} />}
                        {v.platforms.cl && <PlatformDot p="cl" s={v.platforms.cl} />}
                        {v.platforms.g && <PlatformDot p="g" s={v.platforms.g} />}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: vehicle / ad detail (matches ConversationThread main) */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <div className="border-b border-border bg-card px-5 py-3">
            {/* Listing pipeline strip — mirrors conversation stage pipeline */}
            <ListingPipeline status={selected.status} />

            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">
                  {selected.title}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Hash className="h-3 w-3" /> {selected.vin}
                  </span>
                  <span className="flex items-center gap-1">
                    <Gauge className="h-3 w-3" /> {selected.mileage.toLocaleString()} mi
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="h-3 w-3" /> {selected.body}
                  </span>
                  <span className="flex items-center gap-1">
                    <Fuel className="h-3 w-3" /> {selected.fuel}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[11px] font-semibold text-background">
                    ${selected.price.toLocaleString()}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      statusBadgeCls(selected.status),
                    )}
                  >
                    {statusLabel(selected.status)}
                  </span>
                  {selected.platforms.fb === "active" && (
                    <span className="flex items-center gap-1 rounded-full bg-ai-soft px-2 py-0.5 text-[10px] font-medium text-ai">
                      <Facebook className="h-3 w-3" /> FB Live
                    </span>
                  )}
                  {selected.platforms.cl === "active" && (
                    <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-medium text-warning">
                      CL Live
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {selected.status === "sold" ? (
                  <span className="flex items-center gap-1 rounded-full bg-destructive/12 px-2.5 py-1 text-[11px] font-medium text-destructive">
                    <CheckCircle2 className="h-3 w-3" /> Sold
                    {selected.soldTo ? ` · ${selected.soldTo.customerName}` : ""}
                  </span>
                ) : (
                  <button
                    onClick={() => setSoldOpen(true)}
                    className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Mark Sold
                  </button>
                )}

                <button
                  onClick={() => setEditOpen(true)}
                  className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
              </div>
            </div>
          </div>

          {/* Communication-style tab bar */}
          <div className="flex items-center gap-1 border-b border-border bg-card px-5 pb-1 pt-3">
            {(["detail", "spec"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setAdView(t)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors",
                  adView === t
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                {t === "detail" ? "Listing Detail" : "Spec Sheet"}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-1">
              <button className="rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted">
                Activity
                <span className="ml-1 rounded-full bg-success px-1 py-0 text-[10px] text-success-foreground">
                  New
                </span>
              </button>
            </div>
          </div>

          {/* Scroll body */}
          <div className="min-h-0 flex-1 overflow-y-auto bg-card">
            {adView === "spec" ? (
              <div className="divide-y divide-border">
                {[
                  ["Price", `$ ${selected.price.toLocaleString()}`],
                  ["Title", `${selected.title} (${selected.vin.slice(0, 6)})…`],
                  [
                    "Platform",
                    <span
                      key="p"
                      className="rounded-full bg-ai-soft px-2 py-0.5 text-[11px] font-medium text-ai"
                    >
                      FB Marketplace
                    </span>,
                  ],
                  [
                    "Facebook Account",
                    <span key="fb" className="text-muted-foreground">
                      Unknown
                    </span>,
                  ],
                  [
                    "Ad Link",
                    <span key="al" className="text-muted-foreground">
                      —
                    </span>,
                  ],
                  ["Created At", "5:31 AM · May 29"],
                  [
                    "Status",
                    <span
                      key="s"
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-medium",
                        statusBadgeCls("pending"),
                      )}
                    >
                      Pending
                    </span>,
                  ],
                  [
                    "Expiration Date",
                    <span key="ex" className="text-muted-foreground">
                      —
                    </span>,
                  ],
                ].map(([k, v], i) => (
                  <div key={i} className="flex items-center justify-between px-5 py-3">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                      {k}
                    </span>
                    <span className="text-[13px] font-medium text-foreground">{v}</span>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* Gallery */}
                <div className="px-5 pt-5">
                  <div className="relative flex h-[320px] items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                    <ImageIcon className="h-12 w-12 text-muted-foreground/50" />
                    <span className="absolute right-3 top-3 rounded-full bg-foreground/70 px-2 py-0.5 text-[11px] font-medium text-background">
                      1 / 37
                    </span>
                    <button className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-card/90 p-1.5 text-foreground hover:bg-card">
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-card/90 p-1.5 text-foreground hover:bg-card">
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span
                          key={i}
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            i === 0 ? "bg-background" : "bg-background/40",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Template editor */}
                <Section
                  title="Ad Copy"
                  icon={Sparkles}
                  action={
                    <div className="flex items-center gap-1">
                      {TEMPLATES.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setTemplate(t.id)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors",
                            template === t.id
                              ? "bg-foreground text-background"
                              : "text-muted-foreground hover:bg-muted",
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  }
                >
                  <div className="overflow-hidden rounded-lg border border-border bg-background">
                    <div className="flex items-center gap-1 border-b border-border px-3 py-1.5 text-muted-foreground">
                      <ToolbarBtn>
                        <Bold className="h-3.5 w-3.5" />
                      </ToolbarBtn>
                      <ToolbarBtn>
                        <Italic className="h-3.5 w-3.5" />
                      </ToolbarBtn>
                      <ToolbarBtn>
                        <List className="h-3.5 w-3.5" />
                      </ToolbarBtn>
                      <span className="mx-1 h-4 w-px bg-border" />
                      <ToolbarBtn>
                        <Type className="h-3.5 w-3.5" />
                      </ToolbarBtn>
                      <ToolbarBtn>S</ToolbarBtn>
                      <ToolbarBtn className="bg-muted">M</ToolbarBtn>
                      <ToolbarBtn>L</ToolbarBtn>
                      <button className="ml-auto rounded-full px-3 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted">
                        Save As Default
                      </button>
                    </div>
                    <textarea
                      className="block h-32 w-full resize-none bg-background px-4 py-3 text-[13px] leading-relaxed text-foreground outline-none"
                      defaultValue={`• ${selected.mileage.toLocaleString()} miles • ${selected.transmission} • ${selected.engine} • ${selected.exterior} exterior / ${selected.interior} interior • ${selected.body}\n\nEasy to drive and great on ${selected.fuel}. Comfortable interior, good visibility, and a solid option for daily commuting or errands. Condition is consistent with the year and mileage. If you're interested or want more info, message me here and I'll be happy to answer any questions.`}
                    />
                  </div>
                </Section>

                {/* Vehicle specifications */}
                <Section title="Vehicle Specifications" icon={Wrench}>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3">
                    <SpecRow icon={Hash} label="VIN" value={selected.vin} />
                    <SpecRow
                      icon={Gauge}
                      label="Mileage"
                      value={`${selected.mileage.toLocaleString()} mi`}
                    />
                    <SpecRow icon={Truck} label="Body" value={selected.body} />
                    <SpecRow icon={Wrench} label="Drivetrain" value={selected.drivetrain} />
                    <SpecRow icon={Wrench} label="Transmission" value={selected.transmission} />
                    <SpecRow icon={Palette} label="Exterior" value={selected.exterior} />
                    <SpecRow icon={Palette} label="Interior" value={selected.interior} />
                    <SpecRow icon={Wrench} label="Engine" value={selected.engine} />
                    <SpecRow icon={Fuel} label="Fuel" value={selected.fuel} />
                    <SpecRow icon={Hash} label="Stock #" value={selected.stock} />
                  </div>
                </Section>
              </>
            )}
          </div>
        </div>

        {/* Right detail panel (matches LeadDetailPanel) */}
        <div className="relative h-full w-[320px] shrink-0 overflow-y-auto border-l border-border bg-surface/40">
          {/* Quick action header — assign-style */}
          <div className="border-b border-border px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Listing for</span>
              <span className="truncate text-sm font-medium text-foreground">{selected.title}</span>
            </div>
          </div>

          <PanelSection title="Listing Status" icon={CircleDot}>
            <div className="flex flex-wrap gap-1.5">
              <PlatformPill p="fb" status={selected.platforms.fb ?? "not-listed"} />
              <PlatformPill p="cl" status={selected.platforms.cl ?? "coming-soon"} />
              <PlatformPill p="g" status={selected.platforms.g ?? "coming-soon"} />
            </div>
          </PanelSection>

          <PanelSection title="Post To" icon={Send}>
            <div className="space-y-1.5">
              <PostToRow
                icon={<Facebook className="h-3.5 w-3.5" />}
                iconCls="bg-ai-soft text-ai"
                label="FB Marketplace"
                right={
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      statusBadgeCls(selected.platforms.fb ?? "not-listed"),
                    )}
                  >
                    {statusLabel(selected.platforms.fb ?? "not-listed")}
                  </span>
                }
                checked
              />
              <PostToRow
                icon={<span className="text-[10px] font-bold leading-none">CL</span>}
                iconCls="bg-warning/15 text-warning"
                label="Craigslist"
                right={
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    Soon
                  </span>
                }
              />
              <PostToRow
                icon={<Globe className="h-3.5 w-3.5" />}
                iconCls="bg-success/12 text-success"
                label="Google Ads"
                right={
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    Soon
                  </span>
                }
              />
            </div>

            <button
              disabled={selected.status === "sold"}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-ai px-3 py-2 text-[13px] font-medium text-ai-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Post to FB Marketplace
            </button>
          </PanelSection>

          <PanelSection title="Ad History" icon={History} count={1}>
            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-warning">
                  <span className="h-2 w-2 rounded-full bg-warning" /> Pending
                </span>
                <span className="rounded-full bg-ai-soft px-1.5 py-0.5 text-[10px] font-medium text-ai">
                  FB
                </span>
              </div>
              <p className="mt-1 truncate text-[11.5px] text-muted-foreground">
                {selected.title} ({selected.vin.slice(0, 4)})…
              </p>
            </div>
          </PanelSection>

          <PanelSection title="Performance" icon={Eye}>
            <div className="grid grid-cols-2 gap-2">
              <MiniStat label="Views" value="—" />
              <MiniStat label="Saves" value="—" />
              <MiniStat label="Messages" value="—" />
              <MiniStat label="Days Live" value="0" />
            </div>
          </PanelSection>
        </div>
      </div>

      <EditVehicleSheet open={editOpen} onOpenChange={setEditOpen} vehicle={selected} />
      <MarkSoldDialog
        open={soldOpen}
        onOpenChange={setSoldOpen}
        vehicle={selected}
        onConfirm={handleMarkSold}
      />
    </div>
  );
}

// ---------- atoms ----------
function ListingPipeline({ status }: { status: ListingStatus }) {
  const stages: { key: ListingStatus; label: string }[] = [
    { key: "not-listed", label: "Draft" },
    { key: "pending", label: "Pending" },
    { key: "active", label: "Live" },
    { key: "sold", label: "Sold" },
  ];
  const activeIdx = stages.findIndex((s) => s.key === status);
  return (
    <div className="mb-3 flex items-center gap-0">
      {stages.map((s, i) => (
        <div key={s.key} className="flex items-center">
          <div className="flex items-center gap-1.5">
            <div
              className={cn(
                "h-3 w-3 rounded-full border-2",
                i <= activeIdx ? "border-success bg-success" : "border-border bg-card",
              )}
            />
            <span
              className={cn(
                "text-[11px] font-medium",
                i <= activeIdx ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {s.label}
            </span>
          </div>
          {i < stages.length - 1 && (
            <div className={cn("mx-2 h-[2px] w-12", i < activeIdx ? "bg-success" : "bg-border")} />
          )}
        </div>
      ))}
    </div>
  );
}

function StageBadge({ label, cls }: { label: string; cls: string }) {
  return <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", cls)}>{label}</span>;
}

function PlatformDot({ p, s }: { p: Platform; s: ListingStatus }) {
  const bg =
    p === "fb"
      ? "bg-ai-soft text-ai"
      : p === "cl"
        ? "bg-warning/15 text-warning"
        : "bg-success/12 text-success";
  const icon =
    p === "fb" ? (
      <Facebook className="h-2.5 w-2.5" />
    ) : (
      <span className="text-[10px] font-bold leading-none">{p.toUpperCase()}</span>
    );
  const dot =
    s === "active"
      ? "bg-success"
      : s === "pending"
        ? "bg-warning"
        : s === "sold"
          ? "bg-destructive"
          : "bg-muted-foreground/40";
  return (
    <span
      className={cn("inline-flex items-center gap-0.5 rounded px-1 py-0.5", bg)}
      title={statusLabel(s)}
    >
      {icon}
      <span className={cn("h-1.5 w-1.5 rounded-full", dot)} />
    </span>
  );
}

function PlatformPill({ p, status }: { p: Platform; status: ListingStatus }) {
  const label = p === "fb" ? "Facebook" : p === "cl" ? "Craigslist" : "Google";
  const icon =
    p === "fb" ? (
      <Facebook className="h-3 w-3" />
    ) : p === "cl" ? (
      <span className="text-[9px] font-bold">CL</span>
    ) : (
      <Globe className="h-3 w-3" />
    );
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
        statusBadgeCls(status),
      )}
    >
      <span className="opacity-80">{icon}</span>
      {label} · {statusLabel(status)}
    </span>
  );
}

function Section({
  title,
  icon: Icon,
  action,
  children,
}: {
  title: string;
  icon: React.ElementType;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-border px-5 py-4">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {title}
          </h3>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function PanelSection({
  title,
  icon: Icon,
  count,
  children,
}: {
  title: string;
  icon: React.ElementType;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-border px-4 py-3.5">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {title}
          </h3>
        </div>
        {typeof count === "number" && (
          <span className="text-[10px] text-muted-foreground">({count})</span>
        )}
      </div>
      {children}
    </div>
  );
}

function ToolbarBtn({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <button
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

function SpecRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{label}</div>
        <div className="truncate text-[13px] font-medium text-foreground">{value}</div>
      </div>
    </div>
  );
}

function PostToRow({
  icon,
  iconCls,
  label,
  right,
  checked,
}: {
  icon: React.ReactNode;
  iconCls: string;
  label: string;
  right: React.ReactNode;
  checked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted/60">
      <Checkbox defaultChecked={checked} className="mt-0.5" />
      <span className={cn("flex h-5 w-5 items-center justify-center rounded-md", iconCls)}>
        {icon}
      </span>
      <span className="flex-1 text-[12.5px] font-medium text-foreground">{label}</span>
      {right}
    </label>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <div className="text-[15px] font-semibold tracking-tight text-foreground">{value}</div>
      <div className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function EditVehicleSheet({
  open,
  onOpenChange,
  vehicle,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  vehicle: Vehicle;
}) {
  const fields: [string, string | number][] = [
    ["Body Type", vehicle.body],
    ["Engine", vehicle.engine],
    ["Drive Train", vehicle.drivetrain],
    ["Exterior Color", vehicle.exterior],
    ["Fuel", vehicle.fuel],
    ["Interior Color", vehicle.interior],
    ["Make", vehicle.make],
    ["Mileage", vehicle.mileage],
    ["Model", vehicle.model],
    ["Stock Number", vehicle.stock],
    ["Transmission", vehicle.transmission],
    ["VIN", vehicle.vin],
    ["Year", vehicle.year],
    ["Price", vehicle.price],
  ];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <SheetHeader className="border-b border-border bg-card px-6 py-4 text-left">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <Pencil className="h-3 w-3" /> Edit Vehicle
          </div>
          <SheetTitle className="mt-1 text-base font-semibold tracking-tight">
            {vehicle.title}
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Stock #{vehicle.stock} · VIN {vehicle.vin}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto bg-surface/40 px-6 py-5">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="mb-4 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Car Info
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {fields.map(([label, val]) => (
                <div key={label}>
                  <label className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    {label}
                  </label>
                  <Input defaultValue={String(val)} className="mt-1 h-9 text-[13px]" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-card px-6 py-3">
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-full border border-border px-4 py-1.5 text-[12px] font-medium text-muted-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-full bg-foreground px-4 py-1.5 text-[12px] font-medium text-background hover:opacity-90"
          >
            Save Changes
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ---------- inventory counts strip ----------
type CountsShape = {
  total: number;
  active: number;
  pending: number;
  notListed: number;
  sold: number;
  activeFb: number;
  activeCl: number;
  activeG: number;
  totalAds: number;
};

function InventoryCounts({
  counts,
}: {
  counts: CountsShape;
  workflow?: WorkflowKey;
  onJump?: (k: WorkflowKey) => void;
}) {
  return (
    <div className="border-b border-border bg-surface/60 px-3 py-2.5">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[20px] font-semibold tabular-nums leading-none text-foreground">
            {counts.total}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
            Inventory
          </span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            <span className="tabular-nums font-medium text-foreground">{counts.active}</span> active
          </span>
          <span className="text-border">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-warning" />
            <span className="tabular-nums font-medium text-foreground">{counts.pending}</span>{" "}
            pending
          </span>
          <span className="text-border">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
            <span className="tabular-nums font-medium text-foreground">{counts.sold}</span> sold
          </span>
        </div>
      </div>
      <div className="mt-1.5 flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="inline-flex items-baseline gap-1">
          <span className="tabular-nums font-semibold text-foreground">{counts.totalAds}</span> ads
          live
        </span>
        <span className="text-border">·</span>
        <span className="tabular-nums">{counts.activeFb} FB</span>
        <span className="tabular-nums">{counts.activeCl} CL</span>
        <span className="tabular-nums">{counts.activeG} G</span>
      </div>
    </div>
  );
}

// ---------- actionable filter popover ----------
function FilterPopover({
  workflow,
  setWorkflow,
  platformFilters,
  togglePlatform,
  bodyFilter,
  setBodyFilter,
  attention,
  setAttention,
  onClear,
  hasFilters,
}: {
  workflow: WorkflowKey;
  setWorkflow: (k: WorkflowKey) => void;
  platformFilters: Set<Platform>;
  togglePlatform: (p: Platform) => void;
  bodyFilter: BodyFilter;
  setBodyFilter: (b: BodyFilter) => void;
  attention: AttentionFilter;
  setAttention: (a: AttentionFilter) => void;
  onClear: () => void;
  hasFilters: boolean;
}) {
  const [open, setOpen] = useState(false);
  const activeCount =
    (workflow !== "all" ? 1 : 0) +
    platformFilters.size +
    (bodyFilter !== "all" ? 1 : 0) +
    (attention !== null ? 1 : 0);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "relative shrink-0 flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors",
            activeCount > 0
              ? "border-ai bg-ai-soft text-ai"
              : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Filter className="h-3.5 w-3.5" />
          Filter
          {activeCount > 0 && (
            <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ai px-1 text-[10px] font-semibold text-ai-foreground tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Filters
          </span>
          {hasFilters && (
            <button
              onClick={onClear}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
            >
              Reset
            </button>
          )}
        </div>

        <div className="max-h-[480px] overflow-y-auto">
          <FilterGroup label="Status">
            <div className="grid grid-cols-2 gap-1">
              {WORKFLOW_FILTERS.map((w) => (
                <FilterOption
                  key={w.key}
                  active={workflow === w.key}
                  onClick={() => setWorkflow(w.key)}
                >
                  {w.label}
                </FilterOption>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup label="Platform">
            <div className="grid grid-cols-3 gap-1">
              <FilterOption
                active={platformFilters.has("fb")}
                onClick={() => togglePlatform("fb")}
                icon={<Facebook className="h-3 w-3" />}
              >
                FB
              </FilterOption>
              <FilterOption active={platformFilters.has("cl")} onClick={() => togglePlatform("cl")}>
                Craigslist
              </FilterOption>
              <FilterOption
                active={platformFilters.has("g")}
                onClick={() => togglePlatform("g")}
                icon={<Globe className="h-3 w-3" />}
              >
                Google
              </FilterOption>
            </div>
          </FilterGroup>

          <FilterGroup label="Body type">
            <div className="grid grid-cols-3 gap-1">
              <FilterOption
                active={bodyFilter === "Pickup Truck"}
                onClick={() =>
                  setBodyFilter(bodyFilter === "Pickup Truck" ? "all" : "Pickup Truck")
                }
              >
                Pickup
              </FilterOption>
              <FilterOption
                active={bodyFilter === "SUV"}
                onClick={() => setBodyFilter(bodyFilter === "SUV" ? "all" : "SUV")}
              >
                SUV
              </FilterOption>
              <FilterOption
                active={bodyFilter === "Sedan"}
                onClick={() => setBodyFilter(bodyFilter === "Sedan" ? "all" : "Sedan")}
              >
                Sedan
              </FilterOption>
            </div>
          </FilterGroup>

          <FilterGroup label="Attention">
            <div className="grid grid-cols-2 gap-1">
              <FilterOption
                active={attention === "hot"}
                onClick={() => setAttention(attention === "hot" ? null : "hot")}
                icon={<Flame className="h-3 w-3" />}
              >
                Hot deals
              </FilterOption>
              <FilterOption
                active={attention === "stale"}
                onClick={() => setAttention(attention === "stale" ? null : "stale")}
                icon={<Clock className="h-3 w-3" />}
              >
                Stale 30d+
              </FilterOption>
            </div>
          </FilterGroup>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-4 py-2.5">
          <button
            onClick={() => setOpen(false)}
            className="rounded-full bg-foreground px-3.5 py-1 text-[12px] font-medium text-background hover:opacity-90"
          >
            Apply
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border px-4 py-3 last:border-b-0">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}

function FilterOption({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11.5px] font-medium transition-colors",
        active
          ? "border-ai bg-ai-soft text-ai"
          : "border-border bg-card text-foreground hover:bg-muted",
      )}
    >
      {icon}
      <span className="truncate">{children}</span>
    </button>
  );
}

function ActivePill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ai-soft px-2 py-0.5 text-[10.5px] font-medium text-ai">
      {label}
      <button onClick={onRemove} className="rounded-full p-0.5 hover:bg-ai/15">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

// ---------- mark sold dialog ----------
function MarkSoldDialog({
  open,
  onOpenChange,
  vehicle,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  vehicle: Vehicle;
  onConfirm: (customer: Customer, sendReview: boolean) => void;
}) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sendReview, setSendReview] = useState(true);
  const [salePrice, setSalePrice] = useState<string>(String(vehicle.price));
  const [saleDate, setSaleDate] = useState<string>(new Date().toISOString().slice(0, 10));

  // Reset when opening for a different vehicle
  useEffect(() => {
    if (open) {
      setCustomer(null);
      setSendReview(true);
      setSalePrice(String(vehicle.price));
      setSaleDate(new Date().toISOString().slice(0, 10));
    }
  }, [open, vehicle.id, vehicle.price]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold tracking-tight">Mark as Sold</DialogTitle>
          <DialogDescription className="text-xs">
            {vehicle.year} {vehicle.make} {vehicle.model} · Stock #{vehicle.stock}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Customer picker */}
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Assign customer <span className="text-destructive">*</span>
            </label>
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="mt-1 flex h-10 w-full items-center justify-between rounded-md border border-border bg-background px-3 text-left text-[13px] hover:bg-muted/40"
                >
                  {customer ? (
                    <span className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ai-soft text-[10px] font-semibold text-ai">
                        {customer.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <span className="font-medium text-foreground">{customer.name}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Select a customer…</span>
                  )}
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search customers…" />
                  <CommandList>
                    <CommandEmpty>No customer found.</CommandEmpty>
                    <CommandGroup>
                      {CUSTOMERS.map((c) => (
                        <CommandItem
                          key={c.id}
                          value={`${c.name} ${c.email}`}
                          onSelect={() => {
                            setCustomer(c);
                            setPickerOpen(false);
                          }}
                        >
                          <div className="flex flex-col">
                            <span className="text-[13px] font-medium">{c.name}</span>
                            <span className="text-[11px] text-muted-foreground">{c.email}</span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Sale price + date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Sale price
              </label>
              <input
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-border bg-background px-3 text-[13px] outline-none focus:border-ring"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Sale date
              </label>
              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-border bg-background px-3 text-[13px] outline-none focus:border-ring"
              />
            </div>
          </div>

          {/* Review request */}
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-surface/40 p-3">
            <Checkbox
              checked={sendReview}
              onCheckedChange={(v) => setSendReview(v === true)}
              className="mt-0.5"
            />
            <div className="flex-1">
              <div className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
                <Star className="h-3.5 w-3.5 text-warning" />
                Send Review Request
              </div>
              <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                A review request will be sent to the customer asking them to share their experience
                with this vehicle.
              </p>
            </div>
          </label>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-full border border-border px-4 py-1.5 text-[12px] font-medium text-muted-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            disabled={!customer}
            onClick={() => customer && onConfirm(customer, sendReview)}
            className="rounded-full bg-foreground px-4 py-1.5 text-[12px] font-medium text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark Sold
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
