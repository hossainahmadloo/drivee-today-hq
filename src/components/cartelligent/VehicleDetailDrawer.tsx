import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  TrendingUp,
  TrendingDown,
  Eye,
  MessageSquare,
  Calendar,
  ExternalLink,
  ArrowRight,
  Video as VideoIcon,
  FileText,
  Play,
  UploadCloud,
  Link2,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  actionAccent,
  hotnessColor,
  getHotnessBreakdown,
  type Vehicle,
  type HotnessFactor,
} from "@/lib/cartelligent-data";
import { LogSaleSheet } from "@/components/sold/log-sale-sheet";

const fmtMoney = (n: number) => `$${n.toLocaleString("en-US")}`;
const fmtMiles = (n: number) => `${n.toLocaleString("en-US")} mi`;

function fakeVin(stock: string) {
  const base = `1HGBH41JXMN${stock}`.replace(/[^A-Z0-9]/gi, "").toUpperCase();
  return (base + "X0X0X0X0X0X0").slice(0, 17);
}

function recHeadline(v: Vehicle): string {
  if (!v.recommendedAction) return "";
  switch (v.recommendedAction.type) {
    case "drop_price": {
      const m = v.recommendedAction.detail.match(/-\$([\d,]+)/);
      return m ? `Drop price by $${m[1]}` : "Reduce price to re-trigger demand";
    }
    case "hold_price":
      return "Hold price — demand is strong";
    case "wholesale":
      return "Send to wholesale auction";
    case "fresh":
      return "Fresh arrival — monitor 7 days";
  }
}

function recBullets(v: Vehicle): string[] {
  const dealerAvgDays = 22;
  const bullets: string[] = [];
  bullets.push(`${v.daysInMarket} days in market vs. your ${dealerAvgDays}-day average`);
  if (!v.recommendedAction) return bullets;
  switch (v.recommendedAction.type) {
    case "drop_price":
      bullets.push(`Last 4 similar ${v.model}s sold after avg 6.2% price reduction`);
      bullets.push(
        v.leadsThisWeek === 0
          ? "0 leads in past 7 days suggests pricing issue"
          : `Only ${v.leadsThisWeek} lead${v.leadsThisWeek === 1 ? "" : "s"} this week — momentum cooling`,
      );
      break;
    case "hold_price":
      bullets.push(`Hotness score ${v.hotness}/100 — top of segment`);
      bullets.push(`Lead flow steady week-over-week — current price is converting`);
      break;
    case "wholesale":
      bullets.push(
        `${v.leads} lifetime lead${v.leads === 1 ? "" : "s"} — demand has not materialized`,
      );
      bullets.push("Carrying cost now exceeds projected retail margin");
      break;
    case "fresh":
      bullets.push(`${v.leads} lead${v.leads === 1 ? "" : "s"} since arrival — early signal`);
      bullets.push("Track velocity through day 7 before adjusting price or promotion");
      break;
  }
  return bullets;
}

function comparableSales(v: Vehicle) {
  const base = v.price;
  return [
    { date: "Apr 22", price: base - 1400, days: 18 },
    { date: "Apr 09", price: base - 800, days: 24 },
    { date: "Mar 27", price: base - 1900, days: 31 },
    { date: "Mar 12", price: base - 600, days: 15 },
  ];
}

const leadActivity = [
  { name: "Sarah Chen", action: "viewed VDP", when: "2 days ago", icon: Eye },
  {
    name: "Mike Torres",
    action: "submitted inquiry — no response logged",
    when: "5 days ago",
    icon: MessageSquare,
  },
  { name: "Priya Patel", action: "scheduled test drive", when: "6 days ago", icon: Calendar },
  { name: "James Holloway", action: "viewed VDP (3rd visit)", when: "8 days ago", icon: Eye },
  {
    name: "Dana Kim",
    action: "submitted finance pre-qual",
    when: "11 days ago",
    icon: MessageSquare,
  },
];

export function VehicleDetailDrawer({
  vehicle,
  open,
  onOpenChange,
  scrollTo,
  onEdit,
}: {
  vehicle: Vehicle | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scrollTo?: "media" | null;
  onEdit?: (vehicle: Vehicle) => void;
}) {
  if (!vehicle) return null;
  const v = vehicle;
  const accent = v.recommendedAction ? actionAccent(v.recommendedAction.type) : null;
  const hot = hotnessColor(v.hotness);
  const dealerAvgDays = 22;
  const daysDelta = v.daysInMarket - dealerAvgDays;
  const bullets = recBullets(v);
  const sales = comparableSales(v);
  const avgSoldDays = Math.round(sales.reduce((a, b) => a + b.days, 0) / sales.length);
  const avgSoldPrice = Math.round(sales.reduce((a, b) => a + b.price, 0) / sales.length);
  const breakdown = getHotnessBreakdown(v);
  const stalledLeads = Math.max(0, v.leads - v.leadsThisWeek - Math.floor(v.leads / 3));

  const weekly = [
    Math.max(0, v.leads - 8),
    Math.max(0, v.leads - 6),
    Math.max(0, v.leads - 4),
    Math.max(0, v.leads - 3),
    Math.max(0, v.leads - 1),
    v.leadsThisWeek,
  ];
  const maxW = Math.max(1, ...weekly);

  const mediaRef = useRef<HTMLDivElement | null>(null);
  const [logSaleOpen, setLogSaleOpen] = useState(false);
  const [videoModal, setVideoModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);

  useEffect(() => {
    if (open && scrollTo === "media") {
      const t = setTimeout(() => {
        mediaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
      return () => clearTimeout(t);
    }
  }, [open, scrollTo, vehicle]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className="fixed inset-y-0 right-0 z-50 flex flex-col bg-card border-l border-border shadow-2xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right data-[state=closed]:duration-300 data-[state=open]:duration-300"
          style={{ width: "60vw", maxWidth: "60vw" }}
        >
          <DialogPrimitive.Title className="sr-only">
            {v.year} {v.make} {v.model}
          </DialogPrimitive.Title>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto">
            {/* Header */}
            <div className="relative">
              <img
                src={v.thumbnail.replace("w=120&h=120", "w=1200&h=420")}
                alt={`${v.year} ${v.make} ${v.model}`}
                className="w-full object-cover bg-muted"
                style={{ height: 220 }}
              />
              <div className="absolute top-4 right-4 flex items-center gap-2">
                {onEdit && (
                  <button
                    onClick={() => {
                      onOpenChange(false);
                      onEdit(v);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 h-8 text-[13px] font-medium rounded-md bg-card/90 backdrop-blur border border-border text-foreground hover:bg-muted"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                )}
                <button
                  onClick={() => onOpenChange(false)}
                  className="inline-flex items-center justify-center bg-card/90 backdrop-blur rounded-md border border-border text-foreground/70 hover:text-foreground"
                  style={{ width: 32, height: 32 }}
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {v.year} {v.make} {v.model}
                {v.trim ? (
                  <span className="font-normal text-muted-foreground"> {v.trim}</span>
                ) : null}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] text-muted-foreground">
                <span>
                  <span className="font-medium text-foreground/70">Stock</span> #{v.stock}
                </span>
                <span>
                  <span className="font-medium text-foreground/70">VIN</span> {fakeVin(v.stock)}
                </span>
                <span>
                  <span className="font-medium text-foreground/70">Body</span> {v.bodyType}
                </span>
                <span>
                  <span className="font-medium text-foreground/70">Color</span> {v.exteriorColor}
                </span>
                <span>
                  <span className="font-medium text-foreground/70">Condition</span>{" "}
                  {v.condition === "cpo"
                    ? "CPO"
                    : v.condition.charAt(0).toUpperCase() + v.condition.slice(1)}
                </span>
                <span>
                  <span className="font-medium text-foreground/70">Mileage</span>{" "}
                  {fmtMiles(v.mileage)}
                </span>
                <span>
                  <span className="font-medium text-foreground/70">Price</span> {fmtMoney(v.price)}
                </span>
                {v.isSold && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-destructive">
                    Sold
                  </span>
                )}
                {!v.isSold && v.available && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-success">
                    Available
                  </span>
                )}
                {!v.isSold && !v.available && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-warning">
                    Not Available
                  </span>
                )}
                {v.financeable && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ai/10 px-2 py-0.5 text-ai">
                    Financeable
                  </span>
                )}
              </div>

              {/* Recommendation */}
              {v.recommendedAction && accent && (
                <div
                  className="mt-6 p-5 rounded-lg"
                  style={{
                    backgroundColor: accent.bg,
                    border: `1px solid color-mix(in oklab, ${accent.dot} 25%, transparent)`,
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="shrink-0"
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 999,
                        backgroundColor: accent.dot,
                      }}
                    />
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider"
                      style={{ color: accent.text }}
                    >
                      {v.recommendedAction.label}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-xl font-semibold text-foreground">{recHeadline(v)}</h2>
                  <ul className="mt-3 space-y-1.5">
                    {bullets.map((b, i) => (
                      <li key={i} className="flex gap-2 text-[13px] text-foreground/80">
                        <span
                          className="mt-1.5 shrink-0"
                          style={{
                            width: 4,
                            height: 4,
                            borderRadius: 999,
                            backgroundColor: accent.dot,
                          }}
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center gap-2">
                    <button className="px-3 py-2 text-sm font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90">
                      Apply Recommendation
                    </button>
                    <button className="px-3 py-2 text-sm font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted">
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* Performance */}
              <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Performance
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div className="p-4 rounded-lg border border-border bg-card">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                    Days in Market
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-foreground">
                    {v.daysInMarket}
                  </div>
                  <div
                    className={`mt-1 inline-flex items-center gap-1 text-[12px] ${daysDelta > 0 ? "text-destructive" : "text-success"}`}
                  >
                    {daysDelta > 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {daysDelta > 0 ? `+${daysDelta}` : daysDelta} vs. dealer avg ({dealerAvgDays})
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-border bg-card">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                    Total Leads
                  </div>
                  <div className="mt-1 text-2xl font-semibold text-foreground">{v.leads}</div>
                  <div className="mt-2 flex items-end gap-1" style={{ height: 28 }}>
                    {weekly.map((w, i) => (
                      <div
                        key={i}
                        className={i === weekly.length - 1 ? "bg-ai" : "bg-muted-foreground/40"}
                        style={{
                          width: 8,
                          height: `${(w / maxW) * 100}%`,
                          minHeight: 2,
                          borderRadius: 2,
                        }}
                      />
                    ))}
                  </div>
                  <div className="mt-1 text-[11px] text-muted-foreground/70">
                    {v.leadsThisWeek} this week
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-border bg-card">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                    Hotness Score
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-2xl font-semibold text-foreground">{v.hotness}</span>
                    <span className="text-[12px] text-muted-foreground/70">/ 100</span>
                  </div>
                  <div
                    className="mt-3 w-full overflow-hidden bg-muted"
                    style={{ height: 8, borderRadius: 999 }}
                  >
                    <div
                      style={{
                        width: `${v.hotness}%`,
                        height: "100%",
                        backgroundColor: hot,
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Hotness Breakdown */}
              <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Hotness Breakdown
              </h3>
              <div className="mt-3 p-5 rounded-lg border border-border bg-card">
                <div className="flex items-start gap-6">
                  <HotnessDial score={v.hotness} factors={breakdown.factors} color={hot} />
                  <ul className="flex-1 space-y-3">
                    {breakdown.factors.map((f) => {
                      const pctW = Math.min(100, Math.round(f.pct * 100));
                      const over = f.pct > 1;
                      return (
                        <li key={f.key}>
                          <div className="flex items-baseline justify-between text-[13px]">
                            <span className="font-medium text-foreground">{f.label}</span>
                            <span className="tabular-nums text-foreground/70">
                              {f.value}{" "}
                              <span className="text-muted-foreground/70">/ {f.weight}</span>
                            </span>
                          </div>
                          <div
                            className="mt-1.5 w-full overflow-hidden bg-muted"
                            style={{ height: 6, borderRadius: 999 }}
                          >
                            <div
                              style={{
                                width: `${pctW}%`,
                                height: "100%",
                                backgroundColor: f.color,
                                borderRadius: 999,
                                transition: "width 600ms ease-out",
                                boxShadow: over ? `0 0 0 1px ${f.color} inset` : undefined,
                              }}
                            />
                          </div>
                          <div className="mt-1 text-[12px] text-muted-foreground">{f.note}</div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Lead Activity Summary */}
              <h3 className="mt-8 text-[13px] font-semibold text-foreground">Lead Activity</h3>
              <div className="mt-2 p-4 rounded-lg border border-border bg-card">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                      Active leads
                    </div>
                    <div className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                      {v.leads}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                      Last contact
                    </div>
                    <div className="mt-1 text-lg font-semibold text-foreground">2 days ago</div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">
                      Stalled leads
                    </div>
                    <div
                      className={`mt-1 text-lg font-semibold tabular-nums ${stalledLeads > 0 ? "text-warning" : "text-foreground"}`}
                    >
                      {stalledLeads}
                    </div>
                  </div>
                </div>
                <Link
                  to="/leads"
                  className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-ai hover:underline"
                >
                  View all leads for this vehicle <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {/* Media & Documents */}
              <div ref={mediaRef}>
                <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  Media & Documents
                </h3>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {/* Walk-around Videos */}
                  <div className="p-4 flex flex-col rounded-lg border border-border bg-card">
                    <div className="flex items-center gap-2">
                      <h4 className="text-[13px] font-semibold text-foreground">
                        Walk-around Videos
                      </h4>
                      <span className="text-[11px] tabular-nums text-muted-foreground/70">
                        ({v.videoCount})
                      </span>
                    </div>

                    <div className="mt-3 flex-1">
                      {v.videoCount > 0 ? (
                        <div className="flex gap-2 overflow-x-auto">
                          {Array.from({ length: v.videoCount }).map((_, i) => (
                            <VideoThumb
                              key={i}
                              thumbnail={v.thumbnail}
                              duration={i === 0 ? "1:42" : "0:58"}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center px-3 py-5 rounded-lg border border-dashed border-border bg-muted/30">
                          <VideoIcon className="h-5 w-5 text-muted-foreground/70" />
                          <p className="mt-2 text-[12px] text-foreground/70">
                            No videos yet — likely hurting conversion on this vehicle
                          </p>
                          <button
                            onClick={() => setVideoModal(true)}
                            className="mt-3 px-3 py-1.5 text-[12px] font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90"
                          >
                            Add Video
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setVideoModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted"
                      >
                        <Link2 className="h-3 w-3" /> Paste Video Link
                      </button>
                      <button
                        onClick={() => setVideoModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted"
                      >
                        <UploadCloud className="h-3 w-3" /> Upload Video
                      </button>
                    </div>
                  </div>

                  {/* Vehicle History */}
                  <div className="p-4 flex flex-col rounded-lg border border-border bg-card">
                    <h4 className="text-[13px] font-semibold text-foreground">
                      Vehicle History Report
                    </h4>

                    <div className="mt-3 flex-1">
                      {v.historyReport ? (
                        <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                          <span
                            className="inline-flex shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
                            style={{ width: 36, height: 36 }}
                          >
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-semibold text-foreground">
                              {v.historyReport.filename}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {v.historyReport.source} · uploaded {v.historyReport.uploadedDaysAgo}{" "}
                              day{v.historyReport.uploadedDaysAgo === 1 ? "" : "s"} ago
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button className="px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted">
                              View
                            </button>
                            <button className="px-2.5 py-1.5 text-[11px] font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90">
                              Share with lead
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center px-3 py-5 rounded-lg border border-dashed border-border bg-muted/30">
                          <FileText className="h-5 w-5 text-muted-foreground/70" />
                          <p className="mt-2 text-[12px] text-foreground/70">
                            No history report — most buyers expect this
                          </p>
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              onClick={() => setHistoryModal(true)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted"
                            >
                              <Link2 className="h-3 w-3" /> Paste Report Link
                            </button>
                            <button
                              onClick={() => setHistoryModal(true)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90"
                            >
                              <UploadCloud className="h-3 w-3" /> Upload PDF
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sold-history comparison */}
              <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                How similar vehicles performed at your dealership
              </h3>
              <div className="mt-3 p-4 rounded-lg border border-border bg-card">
                <p className="text-[13px] text-foreground/80">
                  Last 4{" "}
                  <span className="font-semibold">
                    {v.year - 1}–{v.year} {v.make} {v.model}
                  </span>{" "}
                  variants sold in avg <span className="font-semibold">{avgSoldDays} days</span> at
                  avg <span className="font-semibold">{fmtMoney(avgSoldPrice)}</span>.
                </p>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Average price reduction before sale:{" "}
                  <span className="font-semibold text-foreground/70">6.2%</span>
                </p>
                <div className="mt-3 overflow-hidden rounded-md border border-border/60">
                  <div
                    className="grid px-3 text-[11px] uppercase tracking-wider bg-muted/30 text-muted-foreground/70"
                    style={{ gridTemplateColumns: "1fr 1fr 1fr", height: 32, alignItems: "center" }}
                  >
                    <div>Sold Date</div>
                    <div>Price</div>
                    <div>Days</div>
                  </div>
                  {sales.map((s, i) => (
                    <div
                      key={i}
                      className="grid px-3 text-[13px] border-t border-border/60 text-foreground"
                      style={{
                        gridTemplateColumns: "1fr 1fr 1fr",
                        height: 36,
                        alignItems: "center",
                      }}
                    >
                      <div>{s.date}</div>
                      <div>{fmtMoney(s.price)}</div>
                      <div>{s.days}d</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lead activity */}
              <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Recent lead activity
              </h3>
              <div className="mt-3 space-y-2">
                {leadActivity.map((l, i) => {
                  const Icon = l.icon;
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card"
                    >
                      <span
                        className="inline-flex shrink-0 items-center justify-center rounded-md bg-muted"
                        style={{ width: 28, height: 28 }}
                      >
                        <Icon className="h-3.5 w-3.5 text-foreground/70" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] text-foreground">
                          <span className="font-semibold">{l.name}</span>
                          <span className="text-muted-foreground"> — {l.action}</span>
                        </div>
                        <div className="text-[11px] text-muted-foreground/70">{l.when}</div>
                      </div>
                      <button className="inline-flex items-center gap-1 text-[12px] font-medium text-ai hover:underline">
                        View Lead <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div style={{ height: 16 }} />
            </div>
          </div>

          {/* Sticky bottom action bar */}
          <div className="flex items-center justify-end gap-2 px-8 py-4 border-t border-border bg-card">
            <button className="px-3 py-2 text-sm font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted">
              Adjust Price
            </button>
            <button
              onClick={() => setLogSaleOpen(true)}
              className="px-3 py-2 text-sm font-medium rounded-md bg-foreground text-background hover:opacity-90"
            >
              Mark as Sold
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>

      <AddVideoModal open={videoModal} onOpenChange={setVideoModal} />
      <AddHistoryModal open={historyModal} onOpenChange={setHistoryModal} />
      <LogSaleSheet
        open={logSaleOpen}
        onOpenChange={setLogSaleOpen}
        prefill={{
          vehicle: {
            year: v.year,
            make: v.make,
            model: v.model,
            trim: v.trim,
            vin: v.vin,
            stock: v.stock,
            condition: v.condition,
          },
          price: v.price,
          enteredVia: "auto",
        }}
      />
    </DialogPrimitive.Root>
  );
}

/* ---------------- Helpers ---------------- */

function VideoThumb({ thumbnail, duration }: { thumbnail: string; duration: string }) {
  return (
    <div
      className="group relative shrink-0 overflow-hidden rounded-lg border border-border"
      style={{ width: 200, aspectRatio: "16 / 9", backgroundColor: "oklch(15% 0.018 275)" }}
    >
      <img
        src={thumbnail.replace("w=120&h=120", "w=400&h=225")}
        alt="Video thumbnail"
        className="h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className="inline-flex items-center justify-center bg-white/90 backdrop-blur rounded-full"
          style={{ width: 36, height: 36 }}
        >
          <Play className="h-4 w-4 text-foreground" />
        </span>
      </div>
      <span
        className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white rounded"
        style={{ backgroundColor: "rgba(15,23,42,0.8)" }}
      >
        {duration}
      </span>
      <button
        type="button"
        aria-label="Delete video"
        className="absolute top-1.5 right-1.5 hidden group-hover:inline-flex items-center justify-center bg-card/90 rounded-full border border-border text-destructive"
        style={{ width: 28, height: 28 }}
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

/* ---------------- Add Video modal ---------------- */

const VIDEO_TAGS = ["Exterior", "Interior", "Engine", "Features", "Test Drive"] as const;

function AddVideoModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [tab, setTab] = useState<"link" | "upload">("link");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const reset = () => {
    setUrl("");
    setTags([]);
    setCaption("");
    setFile(null);
    setTab("link");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
    >
      <DialogContent className="sm:max-w-[560px] p-0 gap-0">
        <DialogHeader className="px-5 py-4 border-b border-border">
          <DialogTitle className="text-[15px] font-semibold text-foreground text-left">
            Add Video
          </DialogTitle>
        </DialogHeader>

        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 border-b border-border">
            {(["link", "upload"] as const).map((t) => {
              const active = tab === t;
              return (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative px-3 py-2 text-[13px] font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {t === "link" ? "Paste Link" : "Upload File"}
                  {active && (
                    <span
                      className="absolute left-2 right-2"
                      style={{ bottom: -1, height: 2, backgroundColor: "var(--ai)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 py-4 space-y-3">
          {tab === "link" ? (
            <>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="YouTube, Vimeo, or any video URL"
                className="w-full px-3 py-2 text-[13px] outline-none rounded-md border border-border bg-card text-foreground"
              />
              {url && (
                <div
                  className="flex items-center justify-center rounded-lg border border-border text-muted-foreground/70"
                  style={{ aspectRatio: "16 / 9", backgroundColor: "oklch(15% 0.018 275)" }}
                >
                  <Play className="h-6 w-6" />
                </div>
              )}
            </>
          ) : (
            <>
              <label className="flex flex-col items-center justify-center text-center px-4 py-6 cursor-pointer rounded-lg border border-dashed border-border bg-muted/30">
                <UploadCloud className="h-6 w-6 text-muted-foreground" />
                <span className="mt-2 text-[12px] text-foreground/70">
                  Drop MP4 or click to browse · Max 100MB
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/*"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
              {file && (
                <div>
                  <div className="text-[12px] text-foreground">{file.name}</div>
                  <div
                    className="mt-1 w-full overflow-hidden bg-muted"
                    style={{ height: 4, borderRadius: 999 }}
                  >
                    <div
                      className="bg-ai"
                      style={{ width: "62%", height: "100%", borderRadius: 999 }}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Tags
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {VIDEO_TAGS.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() =>
                      setTags((prev) =>
                        prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
                      )
                    }
                    className={`px-2.5 py-1 text-[12px] font-medium rounded-md border transition-colors ${
                      active
                        ? "bg-ai text-ai-foreground border-ai"
                        : "bg-card text-foreground/70 border-border hover:bg-muted"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption (optional)"
            className="w-full px-3 py-2 text-[13px] outline-none rounded-md border border-border bg-card text-foreground"
          />
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border bg-muted/30">
          <button
            onClick={() => onOpenChange(false)}
            className="px-3 py-2 text-[13px] font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted"
          >
            Cancel
          </button>
          <button
            disabled={tab === "link" ? !url : !file}
            onClick={() => onOpenChange(false)}
            className="px-3 py-2 text-[13px] font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {tab === "link" ? "Add Video" : "Upload"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Hotness Dial (4 segments) ---------- */
function HotnessDial({
  score,
  factors,
  color,
}: {
  score: number;
  factors: HotnessFactor[];
  color: string;
}) {
  const size = 140;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const gap = 4;
  const totalWeight = factors.reduce((a, f) => a + f.weight, 0);
  let cursor = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {factors.map((f) => {
          const segLen = (f.weight / totalWeight) * C - gap;
          const fillLen = Math.min(1, f.pct) * segLen;
          const offset = -cursor;
          cursor += (f.weight / totalWeight) * C;
          return (
            <g key={f.key}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                strokeWidth={stroke}
                strokeDasharray={`${segLen} ${C - segLen}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
                style={{ stroke: "var(--muted)" }}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={f.color}
                strokeWidth={stroke}
                strokeDasharray={`${fillLen} ${C - fillLen}`}
                strokeDashoffset={offset}
                strokeLinecap="butt"
                style={{ transition: "stroke-dasharray 700ms ease-out" }}
              />
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground/70">Hotness</div>
        <div className="mt-0.5 text-3xl font-semibold tabular-nums" style={{ color }}>
          {score}
        </div>
        <div className="text-[11px] text-muted-foreground/70">/ 100</div>
      </div>
    </div>
  );
}

/* ---------------- Add History modal ---------------- */

function AddHistoryModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [tab, setTab] = useState<"link" | "upload">("link");
  const [url, setUrl] = useState("");
  const [source, setSource] = useState<"CarFax" | "AutoCheck" | "Other">("CarFax");
  const [file, setFile] = useState<File | null>(null);

  const reset = () => {
    setUrl("");
    setSource("CarFax");
    setFile(null);
    setTab("link");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
    >
      <DialogContent className="sm:max-w-[520px] p-0 gap-0">
        <DialogHeader className="px-5 py-4 border-b border-border">
          <DialogTitle className="text-[15px] font-semibold text-foreground text-left">
            Add Vehicle History Report
          </DialogTitle>
        </DialogHeader>

        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 border-b border-border">
            {(["link", "upload"] as const).map((t) => {
              const active = tab === t;
              return (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative px-3 py-2 text-[13px] font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {t === "link" ? "Paste Link" : "Upload PDF"}
                  {active && (
                    <span
                      className="absolute left-2 right-2"
                      style={{ bottom: -1, height: 2, backgroundColor: "var(--ai)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-5 py-4 space-y-3">
          {tab === "link" ? (
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="CarFax, AutoCheck, or any report URL"
              className="w-full px-3 py-2 text-[13px] outline-none rounded-md border border-border bg-card text-foreground"
            />
          ) : (
            <>
              <label className="flex flex-col items-center justify-center text-center px-4 py-6 cursor-pointer rounded-lg border border-dashed border-border bg-muted/30">
                <FileText className="h-6 w-6 text-muted-foreground" />
                <span className="mt-2 text-[12px] text-foreground/70">
                  Drop PDF or click to browse · Max 25MB
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
              {file && (
                <div>
                  <div className="text-[12px] text-foreground">{file.name}</div>
                  <div
                    className="mt-1 w-full overflow-hidden bg-muted"
                    style={{ height: 4, borderRadius: 999 }}
                  >
                    <div
                      className="bg-ai"
                      style={{ width: "48%", height: "100%", borderRadius: 999 }}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Source
            </div>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as "CarFax" | "AutoCheck" | "Other")}
              className="mt-2 w-full px-3 py-2 text-[13px] outline-none rounded-md border border-border bg-card text-foreground"
            >
              <option value="CarFax">CarFax</option>
              <option value="AutoCheck">AutoCheck</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border bg-muted/30">
          <button
            onClick={() => onOpenChange(false)}
            className="px-3 py-2 text-[13px] font-medium rounded-md border border-border bg-card text-foreground/70 hover:bg-muted"
          >
            Cancel
          </button>
          <button
            disabled={tab === "link" ? !url : !file}
            onClick={() => onOpenChange(false)}
            className="px-3 py-2 text-[13px] font-medium rounded-md bg-ai text-ai-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {tab === "link" ? "Save Report" : "Upload"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
