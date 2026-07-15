import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  MessageSquare,
  ExternalLink,
  RefreshCw,
  Reply,
  CheckCircle2,
  AlertCircle,
  Link2,
  Sparkles,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  mockLiveReviews,
  mockReviewSummaries,
  type LiveReview,
  type ReviewSource,
} from "@/lib/review-max-data";

type Filter = "all" | "google" | "yelp";

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

const sourceMeta: Record<ReviewSource, { label: string; dot: string; chip: string }> = {
  google: {
    label: "Google",
    dot: "bg-ai",
    chip: "bg-ai/10 text-ai border-ai/20",
  },
  yelp: {
    label: "Yelp",
    dot: "bg-destructive",
    chip: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

export function LiveReviews() {
  const [reviews, setReviews] = useState<LiveReview[]>(mockLiveReviews);
  const [filter, setFilter] = useState<Filter>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [, force] = useState(0);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [unansweredOnly, setUnansweredOnly] = useState(false);

  // Tick every 30s so "x min ago" stays live
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    return reviews
      .filter((r) => (filter === "all" ? true : r.source === filter))
      .filter((r) => (unansweredOnly ? !r.reply : true))
      .sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt));
  }, [reviews, filter, unansweredOnly]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      // Simulate a fresh review trickling in
      const fresh: LiveReview = {
        id: `g${Date.now()}`,
        source: Math.random() > 0.5 ? "google" : "yelp",
        authorName: ["Sam Patel", "Olivia Brooks", "Jordan Yu"][Math.floor(Math.random() * 3)],
        rating: [4, 5, 5, 5, 3][Math.floor(Math.random() * 5)],
        text: "Just picked up my new car and the team was incredible — exactly what I was hoping for.",
        postedAt: new Date().toISOString(),
        reply: null,
      };
      setReviews((prev) => [fresh, ...prev]);
      setRefreshing(false);
    }, 900);
  };

  const submitReply = (id: string) => {
    if (!replyText.trim()) return;
    setReviews((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, reply: { text: replyText, postedAt: new Date().toISOString() } } : r,
      ),
    );
    setReplyingTo(null);
    setReplyText("");
  };

  const aiSuggest = (r: LiveReview) => {
    const positive = r.rating >= 4;
    const text = positive
      ? `Thank you so much, ${r.authorName.split(" ")[0]}! It means the world to hear this. We can't wait to see you again. — The Drivee Team`
      : `Hi ${r.authorName.split(" ")[0]}, we're truly sorry to hear about your experience. Please reach out to our GM directly so we can make this right. — The Drivee Team`;
    setReplyText(text);
  };

  return (
    <section className="rounded-xl border border-border bg-card">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
            <Star className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground leading-none">Live Reviews</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Streaming from Google &amp; Yelp</p>
          </div>
          <span className="ml-2 flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
            </span>
            Live
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant={unansweredOnly ? "default" : "ghost"}
            className="h-7 gap-1 px-2 text-sm"
            onClick={() => setUnansweredOnly((v) => !v)}
          >
            <Filter className="h-3 w-3" />
            Unanswered
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 px-2 text-sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Source summary cards */}
      <div className="grid grid-cols-1 gap-3 border-b border-border/50 p-4 sm:grid-cols-2">
        {mockReviewSummaries.map((s) => (
          <div
            key={s.source}
            className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/50 p-3"
          >
            <div className={`h-2 w-2 shrink-0 rounded-full ${sourceMeta[s.source].dot}`} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">
                  {sourceMeta[s.source].label}
                </span>
                {s.connected ? (
                  <span className="flex items-center gap-1 rounded-full bg-success/10 px-1.5 py-0.5 text-sm font-medium text-success">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Connected
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full bg-warning/10 px-1.5 py-0.5 text-sm font-medium text-warning">
                    <AlertCircle className="h-2.5 w-2.5" /> Demo data
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-0.5 font-medium text-foreground">
                  <Star className="h-3 w-3 fill-warning text-warning" />
                  {s.rating.toFixed(1)}
                </span>
                <span>{s.totalReviews.toLocaleString()} reviews</span>
                <span className="text-success">+{s.newThisWeek} this week</span>
                {s.unanswered > 0 && (
                  <span className="text-warning">{s.unanswered} unanswered</span>
                )}
              </div>
            </div>
            <Button
              size="sm"
              variant={s.connected ? "ghost" : "default"}
              className="h-7 shrink-0 gap-1 text-sm"
            >
              {s.connected ? (
                <>
                  <ExternalLink className="h-3 w-3" /> Open
                </>
              ) : (
                <>
                  <Link2 className="h-3 w-3" /> Connect
                </>
              )}
            </Button>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center justify-between border-b border-border/50 px-4 py-2">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList className="h-7 bg-muted/50">
            <TabsTrigger value="all" className="h-5 px-3 text-sm">
              All ({reviews.length})
            </TabsTrigger>
            <TabsTrigger value="google" className="h-5 px-3 text-sm">
              Google ({reviews.filter((r) => r.source === "google").length})
            </TabsTrigger>
            <TabsTrigger value="yelp" className="h-5 px-3 text-sm">
              Yelp ({reviews.filter((r) => r.source === "yelp").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="text-xs text-muted-foreground">
          Showing {filtered.length} {filtered.length === 1 ? "review" : "reviews"}
        </span>
      </div>

      {/* Review feed */}
      <div className="max-h-[520px] overflow-y-auto">
        <div className="divide-y divide-border/40">
          <AnimatePresence initial={false}>
            {filtered.map((r) => (
              <motion.article
                key={r.id}
                layout
                initial={{ opacity: 0, y: -8, backgroundColor: "transparent" }}
                animate={{ opacity: 1, y: 0, backgroundColor: "rgba(0,0,0,0)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="px-4 py-4"
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${sourceMeta[r.source].chip} border`}
                  >
                    {r.authorName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div className="min-w-0 flex-1">
                    {/* Header row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{r.authorName}</span>
                      <Badge
                        variant="outline"
                        className={`h-4 px-1.5 text-sm font-medium ${sourceMeta[r.source].chip}`}
                      >
                        {sourceMeta[r.source].label}
                      </Badge>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < r.rating
                                ? "fill-warning text-warning"
                                : "text-muted-foreground/30"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                        {timeAgo(r.postedAt)}
                      </span>
                    </div>

                    {/* Review body */}
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{r.text}</p>

                    {/* Existing reply */}
                    {r.reply && (
                      <div className="mt-3 rounded-md border-l-2 border-primary/40 bg-muted/40 px-3 py-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                          <Reply className="h-2.5 w-2.5" />
                          Owner reply · {timeAgo(r.reply.postedAt)}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{r.reply.text}</p>
                      </div>
                    )}

                    {/* Reply composer */}
                    {replyingTo === r.id ? (
                      <div className="mt-3 space-y-2 rounded-md border border-border bg-background p-2">
                        <Textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a thoughtful reply…"
                          className="min-h-[68px] resize-none text-sm"
                        />
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-6 gap-1 px-2 text-xs"
                            onClick={() => aiSuggest(r)}
                          >
                            <Sparkles className="h-2.5 w-2.5" /> AI suggest
                          </Button>
                          <div className="ml-auto flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs"
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText("");
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              className="h-6 px-2 text-xs"
                              disabled={!replyText.trim()}
                              onClick={() => submitReply(r.id)}
                            >
                              Post reply
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      !r.reply && (
                        <div className="mt-2 flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => {
                              setReplyingTo(r.id);
                              setReplyText("");
                            }}
                          >
                            <MessageSquare className="h-2.5 w-2.5" /> Reply
                          </Button>
                          {r.rating <= 3 && (
                            <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-sm font-semibold text-destructive">
                              Needs response
                            </span>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare className="h-6 w-6 text-muted-foreground/30 mb-2" />
              <p className="text-xs text-muted-foreground">No reviews match your filter</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
