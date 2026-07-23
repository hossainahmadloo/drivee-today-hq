import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  User,
  ChevronRight,
  Check,
  Send,
  Clock,
  Star,
  Eye,
  Search,
  X,
  RotateCcw,
  ChevronDown,
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { PanelCard } from "@/components/ui/panel";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SequenceTrack } from "./SequenceTrack";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  mockSoldVehicles,
  mockCustomers,
  mockCustomerDatabase,
  type SoldVehicle,
  type Customer,
  type CustomerRecord,
  type CustomerStatus,
} from "@/lib/review-max-data";

const MotionPanelCard = motion.create(PanelCard);

interface Props {
  onSelectCustomer: (customer: Customer) => void;
}

export function KanbanBoard({ onSelectCustomer }: Props) {
  const [soldVehicles] = useState<SoldVehicle[]>(mockSoldVehicles);
  const [selectedVehicle, setSelectedVehicle] = useState<SoldVehicle | null>(null);
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(new Set());
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerRecord, setSelectedCustomerRecord] = useState<CustomerRecord | null>(null);
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);

  const inProgress = customers.filter((c) => c.status === "active");
  const completed = customers.filter((c) => c.status === "completed" || c.status === "resolved");

  const filteredCustomerRecords = useMemo(() => {
    if (!customerSearch.trim()) return mockCustomerDatabase;
    const q = customerSearch.toLowerCase();
    return mockCustomerDatabase.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q),
    );
  }, [customerSearch]);

  const handleSelectVehicle = (vehicle: SoldVehicle) => {
    setSelectedVehicle(vehicle);
    setCustomerSearch("");
    // Pre-select the customer associated with this vehicle
    const match = mockCustomerDatabase.find((c) => c.name === vehicle.customerName);
    setSelectedCustomerRecord(match || null);
  };

  const handleSubmit = (vehicle: SoldVehicle) => {
    if (!selectedCustomerRecord) return;
    setSubmittedIds((prev) => new Set(prev).add(vehicle.id));
    setSelectedVehicle(null);
    setSelectedCustomerRecord(null);
    setCustomerSearch("");
  };

  const handleStatusChange = (customerId: string, newStatus: CustomerStatus) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, status: newStatus } : c)),
    );
  };

  const unsubmitted = soldVehicles.filter(
    (v) => !v.submittedToReviewMax && !submittedIds.has(v.id) && !skippedIds.has(v.id),
  );
  const justSubmitted = soldVehicles.filter((v) => submittedIds.has(v.id));
  const skippedVehicles = soldVehicles.filter((v) => skippedIds.has(v.id));

  const handleSkip = (vehicleId: string) => {
    setSkippedIds((prev) => new Set(prev).add(vehicleId));
    if (selectedVehicle?.id === vehicleId) {
      setSelectedVehicle(null);
      setSelectedCustomerRecord(null);
    }
  };

  const handleUndoSkip = (vehicleId: string) => {
    setSkippedIds((prev) => {
      const next = new Set(prev);
      next.delete(vehicleId);
      return next;
    });
  };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-3">
      {/* Column 1: Sold Cars */}
      <KanbanColumn
        title="Sold Cars"
        subtitle="Select car & customer, then submit"
        count={unsubmitted.length}
        accentColor="bg-primary"
      >
        {unsubmitted.length === 0 && justSubmitted.length === 0 && (
          <EmptyState icon={Car} message="No new sold cars to process" />
        )}

        {/* Just submitted — success state */}
        <AnimatePresence>
          {justSubmitted.map((v) => (
            <MotionPanelCard
              key={v.id}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ duration: 0.4 }}
              padding="sm"
            >
              <div className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-success" />
                <span className="text-xs font-medium text-success">Submitted</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{v.vehicle}</p>
              <p className="text-xs text-muted-foreground">{v.customerName}</p>
            </MotionPanelCard>
          ))}
        </AnimatePresence>

        {unsubmitted.map((vehicle, i) => (
          <motion.div
            key={vehicle.id}
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            {selectedVehicle?.id === vehicle.id ? (
              /* Expanded — customer search + confirm */
              <PanelCard padding="sm" className="shadow-card ring-1 ring-primary/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">{vehicle.vehicle}</p>
                    <p className="text-xs text-muted-foreground">
                      {vehicle.stockNumber} · {vehicle.vin.slice(-6)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => {
                      setSelectedVehicle(null);
                      setSelectedCustomerRecord(null);
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Customer search */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                    Select Customer
                  </label>
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email, or phone…"
                      value={customerSearch}
                      onChange={(e) => {
                        setCustomerSearch(e.target.value);
                        setSelectedCustomerRecord(null);
                      }}
                      className="h-7 text-xs pl-7"
                    />
                  </div>

                  {/* Selected customer display */}
                  {selectedCustomerRecord ? (
                    <div className="bg-card border border-primary/20 shadow-sm rounded-md p-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-3 w-3 text-primary" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-foreground">
                            {selectedCustomerRecord.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {selectedCustomerRecord.email}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-5 w-5 p-0"
                        onClick={() => setSelectedCustomerRecord(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    /* Customer search results */
                    <ScrollArea className="max-h-[140px]">
                      <div className="space-y-0.5">
                        {filteredCustomerRecords.length === 0 ? (
                          <p className="text-xs text-muted-foreground text-center py-3">
                            No customers found
                          </p>
                        ) : (
                          filteredCustomerRecords.slice(0, 8).map((cr) => (
                            <button
                              key={cr.id}
                              onClick={() => {
                                setSelectedCustomerRecord(cr);
                                setCustomerSearch("");
                              }}
                              className="w-full text-left px-2 py-1.5 rounded-md hover:bg-muted/50 transition-colors flex items-center gap-2"
                            >
                              <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center shrink-0">
                                <User className="h-2.5 w-2.5 text-muted-foreground" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                  {cr.name}
                                </p>
                                <p className="text-sm text-muted-foreground truncate">
                                  {cr.email} · {cr.phone}
                                </p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  )}
                </div>

                <Button
                  size="sm"
                  className="w-full h-7 text-sm"
                  onClick={() => handleSubmit(vehicle)}
                  disabled={!selectedCustomerRecord}
                >
                  <Send className="h-3 w-3 mr-1" />
                  Submit to Review Max
                </Button>
              </PanelCard>
            ) : (
              /* Collapsed card */
              <PanelCard
                onClick={() => handleSelectVehicle(vehicle)}
                interactive
                padding="sm"
                className="group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-foreground">{vehicle.vehicle}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {vehicle.stockNumber} · {vehicle.salesperson}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSkip(vehicle.id);
                      }}
                    >
                      <X className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                    </Button>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1.5">
                    <User className="h-2.5 w-2.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{vehicle.customerName}</span>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums flex items-center gap-0.5">
                    <Clock className="h-2.5 w-2.5" />
                    {new Date(vehicle.saleDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </PanelCard>
            )}
          </motion.div>
        ))}

        {/* Skipped section */}
        {skippedVehicles.length > 0 && (
          <Collapsible>
            <CollapsibleTrigger className="w-full flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors">
              <ChevronDown className="h-3 w-3 transition-transform [&[data-state=open]]:rotate-180" />
              Skipped ({skippedVehicles.length})
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="space-y-1.5 pt-1">
                {skippedVehicles.map((vehicle) => (
                  <PanelCard key={vehicle.id} padding="sm" className="opacity-60">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {vehicle.vehicle}
                        </p>
                        <p className="text-xs text-muted-foreground/70">{vehicle.customerName}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 text-xs px-2 text-primary hover:text-primary"
                        onClick={() => handleUndoSkip(vehicle.id)}
                      >
                        <RotateCcw className="h-2.5 w-2.5 mr-1" />
                        Undo
                      </Button>
                    </div>
                  </PanelCard>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}
      </KanbanColumn>

      {/* Column 2: In Progress */}
      <KanbanColumn
        title="In Progress"
        subtitle="Active follow-up sequences"
        count={inProgress.length}
        accentColor="bg-warning"
      >
        {inProgress.length === 0 && <EmptyState icon={Clock} message="No active sequences" />}
        {inProgress.map((customer, i) => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            index={i}
            onSelect={onSelectCustomer}
            onStatusChange={handleStatusChange}
          />
        ))}
      </KanbanColumn>

      {/* Column 3: Completed */}
      <KanbanColumn
        title="Completed"
        subtitle="Reviews received"
        count={completed.length}
        accentColor="bg-success"
      >
        {completed.length === 0 && <EmptyState icon={Check} message="No completed reviews yet" />}
        {completed.map((customer, i) => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            index={i}
            onSelect={onSelectCustomer}
            onStatusChange={handleStatusChange}
            showFeedback
          />
        ))}
      </KanbanColumn>
    </div>
  );
}

/* ---- Sub-components ---- */

// Chip recipes follow the StatusBadge tones (ai / positive / critical / neutral)
const statusOptions: { value: CustomerStatus; label: string; color: string }[] = [
  { value: "active", label: "Active", color: "bg-ai-soft text-ai border-ai/20" },
  { value: "completed", label: "Completed", color: "bg-success/12 text-success border-success/20" },
  {
    value: "at-risk",
    label: "At Risk",
    color: "bg-destructive/10 text-destructive border-destructive/20",
  },
  { value: "resolved", label: "Resolved", color: "bg-muted text-muted-foreground border-border" },
];

function CustomerCard({
  customer,
  index,
  onSelect,
  onStatusChange,
  showFeedback,
}: {
  customer: Customer;
  index: number;
  onSelect: (c: Customer) => void;
  onStatusChange: (id: string, status: CustomerStatus) => void;
  showFeedback?: boolean;
}) {
  const currentStatus = statusOptions.find((s) => s.value === customer.status);

  return (
    <MotionPanelCard
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      padding="sm"
      className="group transition-shadow hover:shadow-sm"
    >
      <div className="flex items-start justify-between mb-1.5">
        <div className="flex-1 cursor-pointer" onClick={() => onSelect(customer)}>
          <p className="text-xs font-semibold text-foreground">{customer.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{customer.vehicle}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {customer.sentimentScore !== null && (
            <div className="flex items-center gap-0.5">
              <Star
                className={`h-3 w-3 ${
                  customer.sentimentScore >= 4
                    ? "text-warning fill-warning"
                    : "text-destructive fill-destructive"
                }`}
              />
              <span className="text-sm font-semibold tabular-nums text-foreground">
                {customer.sentimentScore}
              </span>
            </div>
          )}
          <Eye
            className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-primary transition-colors cursor-pointer"
            onClick={() => onSelect(customer)}
          />
        </div>
      </div>

      {/* Sequence track for in-progress */}
      {customer.status === "active" && (
        <div className="mb-2">
          <SequenceTrack steps={customer.sequence} />
        </div>
      )}

      {/* Feedback for completed */}
      {showFeedback && customer.feedback && (
        <p className="text-xs text-muted-foreground line-clamp-2 italic leading-relaxed mb-1.5">
          "{customer.feedback}"
        </p>
      )}

      {/* Status + salesperson */}
      <div className="flex items-center justify-between mt-1">
        <span className="text-xs text-muted-foreground">{customer.salesperson}</span>
        <Select
          value={customer.status}
          onValueChange={(val) => onStatusChange(customer.id, val as CustomerStatus)}
        >
          <SelectTrigger
            className={`h-5 text-sm font-semibold border rounded-full px-2 w-auto gap-1 ${currentStatus?.color}`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-xs">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Countdown for waiting */}
      {customer.status === "active" && customer.sequence.find((s) => s.status === "waiting") && (
        <div className="mt-1">
          <span className="text-xs text-primary font-medium flex items-center gap-0.5">
            <Clock className="h-2.5 w-2.5" />
            Next: {customer.sequence.find((s) => s.status === "waiting")?.countdown}
          </span>
        </div>
      )}
    </MotionPanelCard>
  );
}

function KanbanColumn({
  title,
  subtitle,
  count,
  accentColor,
  children,
}: {
  title: string;
  subtitle: string;
  count: number;
  accentColor: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-h-0 flex-col rounded-xl bg-muted/40 p-3">
      <div className="mb-1 flex items-center gap-1.5 px-1">
        <span className={`h-2 w-2 rounded-full ${accentColor}`} aria-hidden />
        <h2 className="truncate text-2xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {title}
        </h2>
        <span className="rounded-full bg-background/70 px-1.5 py-px text-2xs font-semibold tabular-nums text-muted-foreground">
          {count}
        </span>
      </div>
      <p className="mb-2 px-1 text-xs text-muted-foreground">{subtitle}</p>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="space-y-2 pr-1">{children}</div>
      </div>
    </section>
  );
}

function EmptyState({ icon: Icon, message }: { icon: typeof Car; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Icon className="h-6 w-6 text-muted-foreground/20 mb-2" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
