import { useEffect, useMemo, useRef, useState } from "react";
import {
  Trash2,
  Upload,
  X,
  Plus,
  FileText,
  Link as LinkIcon,
  Image as ImageIcon,
  Sparkles,
  HelpCircle,
  Loader2,
  Info,
  ChevronDown,
  Car,
  DollarSign,
  Gauge,
  ShieldCheck,
  MessageSquare,
  Settings2,
  Film,
  Hash,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import type {
  Vehicle,
  BodyType,
  ExteriorColor,
  VehicleCondition,
  FuelType,
  TransmissionType,
  DriveTrainType,
} from "@/lib/cartelligent-data";
import { Switch } from "@/components/ui/switch";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type Mode = "add" | "edit";
type HistorySource = "CarFax" | "AutoCheck" | "Other";
type ThumbMode = "url" | "upload";

type FormState = {
  stock: string;
  vin: string;
  year: string;
  make: string;
  model: string;
  trim: string;
  bodyType: BodyType | "";
  exteriorColor: string;
  condition: VehicleCondition | "";
  price: string;
  marketPrice: string;
  mileage: string;
  daysInMarket: string;
  isSold: boolean;
  financeable: boolean;
  available: boolean;
  thumbMode: ThumbMode;
  thumbnailUrl: string;
  thumbnailFile: File | null;
  thumbnailFilePreview: string;
  videoUrls: string[];
  videoFiles: File[];
  historySource: HistorySource;
  historyFile: File | null;
  historyExistingFilename: string;
  firstMessage: string;
  // More details
  interiorColor: string;
  fuelType: FuelType | "";
  transmission: TransmissionType | "";
  driveTrain: DriveTrainType | "";
  cylinders: string;
  engine: string;
  cityMpg: string;
  highwayMpg: string;
  titleStatus: string;
};

const PLACEHOLDER_THUMB =
  "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=120&h=120&q=70";

const emptyForm = (): FormState => ({
  stock: "",
  vin: "",
  year: String(new Date().getFullYear()),
  make: "",
  model: "",
  trim: "",
  bodyType: "",
  exteriorColor: "",
  condition: "",
  price: "",
  marketPrice: "",
  mileage: "",
  daysInMarket: "0",
  isSold: false,
  financeable: true,
  available: true,
  thumbMode: "url",
  thumbnailUrl: "",
  thumbnailFile: null,
  thumbnailFilePreview: "",
  videoUrls: [],
  videoFiles: [],
  historySource: "CarFax",
  historyFile: null,
  historyExistingFilename: "",
  firstMessage: "",
  interiorColor: "",
  fuelType: "",
  transmission: "",
  driveTrain: "",
  cylinders: "",
  engine: "",
  cityMpg: "",
  highwayMpg: "",
  titleStatus: "",
});

const fromVehicle = (v: Vehicle): FormState => ({
  stock: v.stock,
  vin: v.vin ?? "",
  year: String(v.year),
  make: v.make,
  model: v.model,
  trim: v.trim ?? "",
  bodyType: v.bodyType,
  exteriorColor: v.exteriorColor,
  condition: v.condition,
  price: String(v.price),
  marketPrice: String(v.marketPrice),
  mileage: String(v.mileage),
  daysInMarket: String(v.daysInMarket),
  isSold: v.isSold ?? v.status === "sold",
  financeable: v.financeable ?? true,
  available: v.available ?? v.status === "available",
  thumbMode: "url",
  thumbnailUrl: v.thumbnail,
  thumbnailFile: null,
  thumbnailFilePreview: "",
  videoUrls: [],
  videoFiles: [],
  historySource: (v.historyReport?.source ?? "CarFax") as HistorySource,
  historyFile: null,
  historyExistingFilename: v.historyReport?.filename ?? "",
  firstMessage: v.firstMessage ?? "",
  interiorColor: v.interiorColor ?? "",
  fuelType: v.fuelType ?? "",
  transmission: v.transmission ?? "",
  driveTrain: v.driveTrain ?? "",
  cylinders: v.cylinders ?? "",
  engine: v.engine ?? "",
  cityMpg: v.cityMpg ?? "",
  highwayMpg: v.highwayMpg ?? "",
  titleStatus: v.titleStatus ?? "",
});

type TouchedMap = Partial<Record<string, boolean>>;

export function VehicleFormSheet({
  open,
  mode,
  initial,
  existingStockNumbers,
  onSave,
  onDelete,
  onOpenChange,
}: {
  open: boolean;
  mode: Mode;
  initial?: Vehicle;
  existingStockNumbers: string[];
  onSave: (vehicle: Vehicle) => void;
  onDelete?: (id: string) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [touched, setTouched] = useState<TouchedMap>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial ? fromVehicle(initial) : emptyForm());
      setTouched({});
    }
  }, [open, initial]);

  // Revoke object URLs on unmount / change
  useEffect(() => {
    return () => {
      if (form.thumbnailFilePreview) URL.revokeObjectURL(form.thumbnailFilePreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.thumbnailFilePreview]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const markTouched = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  const currentYear = new Date().getFullYear();

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    const stockNorm = form.stock.trim().toLowerCase();
    if (stockNorm) {
      const conflict = existingStockNumbers
        .filter((s) => mode === "add" || s.toLowerCase() !== (initial?.stock ?? "").toLowerCase())
        .some((s) => s.toLowerCase() === stockNorm);
      if (conflict) e.stock = "Stock # already exists";
    }
    const year = Number(form.year);
    if (!Number.isInteger(year) || year < 1980 || year > currentYear + 1)
      e.year = `Use a year between 1980 and ${currentYear + 1}`;
    if (!form.make.trim()) e.make = "Required";
    if (!form.model.trim()) e.model = "Required";
    if (!form.vin.trim()) e.vin = "Required";
    if (form.price) {
      const price = Number(form.price);
      if (Number.isNaN(price) || price < 0) e.price = "Must be ≥ 0";
    }
    if (form.marketPrice) {
      const mp = Number(form.marketPrice);
      if (Number.isNaN(mp) || mp < 0) e.marketPrice = "Must be ≥ 0";
    }
    if (form.mileage) {
      const miles = Number(form.mileage);
      if (Number.isNaN(miles) || miles < 0) e.mileage = "Must be ≥ 0";
    }

    if (form.thumbMode === "url") {
      if (form.thumbnailUrl && !/^https?:\/\//i.test(form.thumbnailUrl))
        e.thumbnail = "Must start with http:// or https://";
    } else {
      if (!form.thumbnailFile && !form.thumbnailFilePreview) e.thumbnail = "Choose an image file";
    }

    // History report required
    const hasHistory = !!form.historyFile || !!form.historyExistingFilename;
    if (!hasHistory) e.history = "Attach a history report file";

    // Video urls validity
    form.videoUrls.forEach((u, i) => {
      if (u.trim() && !/^https?:\/\//i.test(u.trim()))
        e[`videoUrl_${i}`] = "Must start with http:// or https://";
    });

    return e;
  }, [form, existingStockNumbers, initial?.stock, mode, currentYear]);

  const isValid = Object.keys(errors).length === 0;

  const priceNum = Number(form.price || 0);
  const marketNum = Number(form.marketPrice || 0);
  const priceDelta =
    form.price && form.marketPrice && !errors.price && !errors.marketPrice
      ? priceNum - marketNum
      : null;

  const showErr = (key: string) => touched[key] && !!errors[key];

  const handleSave = () => {
    // touch everything
    const allKeys = [
      "stock",
      "vin",
      "year",
      "make",
      "model",
      "price",
      "marketPrice",
      "mileage",
      "thumbnail",
      "history",
      ...form.videoUrls.map((_, i) => `videoUrl_${i}`),
    ];
    setTouched((t) => {
      const next = { ...t };
      allKeys.forEach((k) => (next[k] = true));
      return next;
    });
    if (!isValid) return;

    const finalThumbnail =
      form.thumbMode === "upload"
        ? form.thumbnailFilePreview || PLACEHOLDER_THUMB
        : form.thumbnailUrl.trim() || PLACEHOLDER_THUMB;

    const videoCount =
      form.videoFiles.length + form.videoUrls.filter((u) => u.trim().length > 0).length;

    const base: Vehicle = initial
      ? { ...initial }
      : {
          id: `v-${Date.now()}`,
          stock: "",
          year: 0,
          make: "",
          model: "",
          bodyType: "SUV",
          exteriorColor: "Black",
          condition: "used",
          price: 0,
          marketPrice: 0,
          mileage: 0,
          hotness: 50,
          daysInMarket: 0,
          leads: 0,
          leadsThisWeek: 0,
          status: "available",
          thumbnail: PLACEHOLDER_THUMB,
          recommendedAction: null,
          videoCount: 0,
          historyReport: null,
        };

    const filename =
      form.historyFile?.name || form.historyExistingFilename || `report-${form.stock.trim()}.pdf`;

    const saved: Vehicle = {
      ...base,
      stock: form.stock.trim(),
      vin: form.vin.trim() || undefined,
      year: Number(form.year),
      make: form.make.trim(),
      model: form.model.trim(),
      trim: form.trim.trim() || undefined,
      bodyType: (form.bodyType || "Other") as BodyType,
      exteriorColor: form.exteriorColor.trim(),
      condition: (form.condition || "used") as VehicleCondition,
      price: Number(form.price || 0),
      marketPrice: Number(form.marketPrice || form.price || 0),
      mileage: Number(form.mileage || 0),
      daysInMarket: Number(form.daysInMarket || 0),
      status: form.isSold ? "sold" : form.available ? "available" : "sold",
      isSold: form.isSold,
      financeable: form.financeable,
      available: form.available,
      thumbnail: finalThumbnail,
      videoCount,
      historyReport: {
        source: form.historySource,
        filename,
        uploadedDaysAgo: form.historyFile ? 0 : (initial?.historyReport?.uploadedDaysAgo ?? 1),
      },
      firstMessage: form.firstMessage.trim() || undefined,
      interiorColor: form.interiorColor.trim() || undefined,
      fuelType: form.fuelType || undefined,
      transmission: form.transmission || undefined,
      driveTrain: form.driveTrain || undefined,
      cylinders: form.cylinders.trim() || undefined,
      engine: form.engine.trim() || undefined,
      cityMpg: form.cityMpg.trim() || undefined,
      highwayMpg: form.highwayMpg.trim() || undefined,
      titleStatus: form.titleStatus.trim() || undefined,
    };
    onSave(saved);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[680px] sm:max-w-[680px] max-w-[92vw] p-0 flex flex-col gap-0 bg-background"
      >
        <SheetHeader className="px-7 py-5 border-b border-border space-y-1 bg-card/40">
          <SheetTitle className="text-base">
            {mode === "edit" ? "Edit vehicle" : "Add vehicle"}
          </SheetTitle>
          <SheetDescription className="text-[12.5px] text-muted-foreground">
            {mode === "edit" && initial
              ? `Stock #${initial.stock} · ${initial.year} ${initial.make} ${initial.model}`
              : "Fill in the details below. Required fields are marked with *."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-7 py-7 space-y-5 bg-muted/20">
          {/* Identity */}
          <FormSection
            icon={<Car className="h-4 w-4" />}
            title="Identity"
            description="What is this vehicle? Core specs used across listings."
          >
            <div className="space-y-4">
              <Field
                label="VIN"
                required
                hint="17-character vehicle identification number"
                error={showErr("vin") ? errors.vin : undefined}
              >
                <SoftInput
                  invalid={showErr("vin")}
                  value={form.vin}
                  onChange={(e) => set("vin", e.target.value.toUpperCase())}
                  onBlur={() => markTouched("vin")}
                  placeholder="1HGBH41JXMN109186"
                  maxLength={17}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="Year"
                  required
                  hint={`Between 1980 and ${currentYear + 1}`}
                  error={showErr("year") ? errors.year : undefined}
                >
                  <SoftInput
                    invalid={showErr("year")}
                    type="number"
                    value={form.year}
                    onChange={(e) => set("year", e.target.value)}
                    onBlur={() => markTouched("year")}
                  />
                </Field>
                <Field label="Make" required error={showErr("make") ? errors.make : undefined}>
                  <SoftInput
                    invalid={showErr("make")}
                    value={form.make}
                    onChange={(e) => set("make", e.target.value)}
                    onBlur={() => markTouched("make")}
                    placeholder="Toyota"
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Model" required error={showErr("model") ? errors.model : undefined}>
                  <SoftInput
                    invalid={showErr("model")}
                    value={form.model}
                    onChange={(e) => set("model", e.target.value)}
                    onBlur={() => markTouched("model")}
                    placeholder="RAV4"
                  />
                </Field>
                <Field label="Trim">
                  <SoftInput
                    value={form.trim}
                    onChange={(e) => set("trim", e.target.value)}
                    placeholder="XLE"
                  />
                </Field>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Field label="Body type">
                  <Select
                    value={form.bodyType}
                    onValueChange={(v) => set("bodyType", v as BodyType)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SUV">SUV</SelectItem>
                      <SelectItem value="Sedan">Sedan</SelectItem>
                      <SelectItem value="Truck">Truck</SelectItem>
                      <SelectItem value="Coupe">Coupe</SelectItem>
                      <SelectItem value="Hatchback">Hatchback</SelectItem>
                      <SelectItem value="Wagon">Wagon</SelectItem>
                      <SelectItem value="Convertible">Convertible</SelectItem>
                      <SelectItem value="Van">Van</SelectItem>
                      <SelectItem value="Minivan">Minivan</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Exterior color">
                  <SoftInput
                    value={form.exteriorColor}
                    onChange={(e) => set("exteriorColor", e.target.value)}
                    placeholder="Midnight Black"
                  />
                </Field>
                <Field label="Condition">
                  <Select
                    value={form.condition}
                    onValueChange={(v) => set("condition", v as VehicleCondition)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="used">Used</SelectItem>
                      <SelectItem value="cpo">Certified Pre-Owned</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field
                label="Stock number"
                hint="Your dealer's internal stock identifier"
                error={showErr("stock") ? errors.stock : undefined}
              >
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <SoftInput
                    invalid={showErr("stock")}
                    value={form.stock}
                    onChange={(e) => set("stock", e.target.value)}
                    onBlur={() => markTouched("stock")}
                    placeholder="C24187"
                    className="pl-8"
                  />
                </div>
              </Field>
            </div>
          </FormSection>

          {/* Pricing */}
          <FormSection
            icon={<DollarSign className="h-4 w-4" />}
            title="Pricing"
            description="Your asking price versus current market value."
          >
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price" required error={showErr("price") ? errors.price : undefined}>
                <PrefixInput
                  prefix="$"
                  type="number"
                  invalid={showErr("price")}
                  value={form.price}
                  onChange={(v) => set("price", v)}
                  onBlur={() => markTouched("price")}
                />
              </Field>
              <Field
                label="Market price"
                hint="Estimated fair market value"
                error={showErr("marketPrice") ? errors.marketPrice : undefined}
              >
                <PrefixInput
                  prefix="$"
                  type="number"
                  invalid={showErr("marketPrice")}
                  value={form.marketPrice}
                  onChange={(v) => set("marketPrice", v)}
                  onBlur={() => markTouched("marketPrice")}
                />
              </Field>
            </div>
            {priceDelta !== null && (
              <div
                className={cn(
                  "mt-3 rounded-md border px-3 py-2 text-[12.5px] font-medium",
                  priceDelta > 0
                    ? "border-warning/30 bg-warning/10 text-warning"
                    : "border-success/30 bg-success/10 text-success",
                )}
              >
                {priceDelta > 0
                  ? `Priced $${priceDelta.toLocaleString("en-US")} above market`
                  : `Priced $${Math.abs(priceDelta).toLocaleString("en-US")} below market`}
              </div>
            )}
          </FormSection>

          {/* Condition & Status */}
          <FormSection
            icon={<Gauge className="h-4 w-4" />}
            title="Condition & status"
            description="Mileage, lot age, and availability flags."
          >
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="Mileage"
                  required
                  error={showErr("mileage") ? errors.mileage : undefined}
                >
                  <SuffixInput
                    suffix="mi"
                    type="number"
                    invalid={showErr("mileage")}
                    value={form.mileage}
                    onChange={(v) => set("mileage", v)}
                    onBlur={() => markTouched("mileage")}
                  />
                </Field>
                <Field label="Days in market">
                  <SoftInput
                    type="number"
                    value={form.daysInMarket}
                    onChange={(e) => set("daysInMarket", e.target.value)}
                    placeholder="0"
                  />
                </Field>
              </div>
              <TooltipProvider>
                <div className="divide-y divide-border rounded-lg border border-border bg-background">
                  <SwitchRow
                    label="Car is sold"
                    description="Mark this vehicle as sold and remove from active inventory"
                    checked={form.isSold}
                    onChange={(checked) => {
                      set("isSold", checked);
                      if (checked) set("available", false);
                    }}
                  />
                  <SwitchRow
                    label="Financeable"
                    description="Eligible for in-house financing offers"
                    checked={form.financeable}
                    onChange={(checked) => set("financeable", checked)}
                  />
                  <SwitchRow
                    label="Available"
                    description="On the lot and ready for test drives"
                    checked={form.available}
                    onChange={(checked) => {
                      set("available", checked);
                      if (checked) set("isSold", false);
                    }}
                  />
                </div>
              </TooltipProvider>
            </div>
          </FormSection>

          {/* Media — thumbnail + videos */}
          <FormSection
            icon={<ImageIcon className="h-4 w-4" />}
            title="Media"
            description="Hero image and walkaround videos shown to buyers."
          >
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <Label className="text-sm font-medium">Thumbnail</Label>
                  <Segmented
                    value={form.thumbMode}
                    onChange={(v) => set("thumbMode", v as ThumbMode)}
                    options={[
                      { value: "url", label: "URL", icon: <LinkIcon className="h-3.5 w-3.5" /> },
                      {
                        value: "upload",
                        label: "Upload",
                        icon: <Upload className="h-3.5 w-3.5" />,
                      },
                    ]}
                  />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    {form.thumbMode === "url" ? (
                      <Field
                        label="Image URL"
                        hint="Direct link to a JPG or PNG"
                        error={showErr("thumbnail") ? errors.thumbnail : undefined}
                      >
                        <SoftInput
                          invalid={showErr("thumbnail")}
                          value={form.thumbnailUrl}
                          onChange={(e) => set("thumbnailUrl", e.target.value)}
                          onBlur={() => markTouched("thumbnail")}
                          placeholder="https://…"
                        />
                      </Field>
                    ) : (
                      <FileDrop
                        accept="image/*"
                        invalid={showErr("thumbnail")}
                        onFile={(file) => {
                          if (form.thumbnailFilePreview)
                            URL.revokeObjectURL(form.thumbnailFilePreview);
                          const preview = URL.createObjectURL(file);
                          setForm((f) => ({
                            ...f,
                            thumbnailFile: file,
                            thumbnailFilePreview: preview,
                          }));
                          markTouched("thumbnail");
                        }}
                        file={form.thumbnailFile}
                        onClear={() => {
                          if (form.thumbnailFilePreview)
                            URL.revokeObjectURL(form.thumbnailFilePreview);
                          setForm((f) => ({ ...f, thumbnailFile: null, thumbnailFilePreview: "" }));
                        }}
                        label="Drop an image or click to browse"
                        icon={<ImageIcon className="h-4 w-4" />}
                      />
                    )}
                    {showErr("thumbnail") && form.thumbMode === "upload" && (
                      <div className="mt-1.5 text-[12px] text-warning">{errors.thumbnail}</div>
                    )}
                  </div>
                  <div className="h-[120px] w-[180px] shrink-0 overflow-hidden rounded-lg border border-border bg-muted flex items-center justify-center">
                    {(() => {
                      const src =
                        form.thumbMode === "upload"
                          ? form.thumbnailFilePreview
                          : !errors.thumbnail
                            ? form.thumbnailUrl
                            : "";
                      return src ? (
                        <img
                          src={src}
                          alt="thumbnail preview"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
                          }}
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                          <ImageIcon className="h-6 w-6" />
                          <span className="text-[10.5px]">Preview</span>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              <div className="h-px bg-border" />

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <Label className="text-sm font-medium flex items-center gap-1.5">
                    <Film className="h-3.5 w-3.5 text-muted-foreground" /> Videos
                  </Label>
                  <span className="text-[11px] text-muted-foreground">
                    {form.videoFiles.length + form.videoUrls.filter((u) => u.trim()).length} added
                  </span>
                </div>
                <div className="space-y-4">
                  <FileDrop
                    accept="video/*"
                    multiple
                    onFiles={(files) => {
                      setForm((f) => ({ ...f, videoFiles: [...f.videoFiles, ...files] }));
                    }}
                    label="Drop video files or click to browse"
                    icon={<Upload className="h-4 w-4" />}
                  />
                  {form.videoFiles.length > 0 && (
                    <div className="space-y-1.5">
                      {form.videoFiles.map((f, i) => (
                        <div
                          key={`${f.name}-${i}`}
                          className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="truncate">{f.name}</span>
                            <span className="text-[11px] text-muted-foreground shrink-0">
                              {(f.size / (1024 * 1024)).toFixed(1)} MB
                            </span>
                          </div>
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() =>
                              setForm((s) => ({
                                ...s,
                                videoFiles: s.videoFiles.filter((_, j) => j !== i),
                              }))
                            }
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label className="text-[12px] text-muted-foreground">
                      Or add video links (YouTube, Vimeo, MP4)
                    </Label>
                    {form.videoUrls.map((url, i) => (
                      <div key={i}>
                        <div className="flex gap-2">
                          <SoftInput
                            invalid={showErr(`videoUrl_${i}`)}
                            value={url}
                            onChange={(e) => {
                              const next = [...form.videoUrls];
                              next[i] = e.target.value;
                              set("videoUrls", next);
                            }}
                            onBlur={() => markTouched(`videoUrl_${i}`)}
                            placeholder="https://…"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              set(
                                "videoUrls",
                                form.videoUrls.filter((_, j) => j !== i),
                              )
                            }
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        {showErr(`videoUrl_${i}`) && (
                          <div className="mt-1 text-[12px] text-warning">
                            {errors[`videoUrl_${i}`]}
                          </div>
                        )}
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => set("videoUrls", [...form.videoUrls, ""])}
                    >
                      <Plus className="h-3.5 w-3.5 mr-1.5" />
                      Add video URL
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </FormSection>

          {/* History report — required */}
          <FormSection
            icon={<ShieldCheck className="h-4 w-4" />}
            title="History report"
            description="Required. Buyers will see this attached to the listing."
            required
          >
            <div className="space-y-4">
              <Field label="Source">
                <Select
                  value={form.historySource}
                  onValueChange={(v) => set("historySource", v as HistorySource)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CarFax">CarFax</SelectItem>
                    <SelectItem value="AutoCheck">AutoCheck</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              {form.historyExistingFilename && !form.historyFile ? (
                <div className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2.5 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="truncate">{form.historyExistingFilename}</span>
                  </div>
                  <button
                    type="button"
                    className="text-[12px] text-ai hover:underline"
                    onClick={() => set("historyExistingFilename", "")}
                  >
                    Replace
                  </button>
                </div>
              ) : (
                <FileDrop
                  accept="application/pdf,image/*"
                  invalid={showErr("history")}
                  file={form.historyFile}
                  onFile={(file) => {
                    set("historyFile", file);
                    markTouched("history");
                  }}
                  onClear={() => set("historyFile", null)}
                  label="Drop the report PDF or image"
                  icon={<FileText className="h-4 w-4" />}
                />
              )}
              {showErr("history") && (
                <div className="text-[12px] text-warning">{errors.history}</div>
              )}
            </div>
          </FormSection>

          {/* First Message */}
          <FormSection
            icon={<MessageSquare className="h-4 w-4" />}
            title="First message"
            description="The opening line your AI sends to new leads about this vehicle."
            headerAction={
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="text-muted-foreground/70 hover:text-foreground transition-colors"
                    aria-label="About the first message"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                </PopoverTrigger>
                <PopoverContent side="top" align="end" className="w-72 text-[12px] leading-relaxed">
                  Leave blank to use your default template. Use{" "}
                  <span className="font-medium">AI Enhance</span> to refine tone and clarity.
                </PopoverContent>
              </Popover>
            }
          >
            <Textarea
              value={form.firstMessage}
              onChange={(e) => set("firstMessage", e.target.value)}
              placeholder="Hi {{name}}, I saw you're interested in the 2024 RAV4 XLE — want me to hold it for a test drive this week?"
              rows={4}
              className="resize-none text-sm"
            />
            <div className="mt-2 flex items-center justify-between">
              <div className="text-[12px] text-muted-foreground">
                {form.firstMessage.trim().length} characters
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={enhancing || !form.firstMessage.trim()}
                onClick={async () => {
                  setEnhancing(true);
                  await new Promise((r) => setTimeout(r, 800));
                  setForm((f) => {
                    const base = f.firstMessage.trim();
                    const vehicleRef = [f.year, f.make, f.model].filter(Boolean).join(" ").trim();
                    const enhanced = vehicleRef
                      ? `Hi {{name}} — thanks for your interest in the ${vehicleRef}. ${base} Let me know a time that works and I'll have it ready for you.`
                      : `Hi {{name}} — ${base} Let me know a time that works and I'll have it ready for you.`;
                    return { ...f, firstMessage: enhanced };
                  });
                  setEnhancing(false);
                }}
              >
                {enhancing ? (
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 mr-1.5 text-ai" />
                )}
                AI Enhance
              </Button>
            </div>
          </FormSection>

          {/* More details (collapsible) */}
          <FormSection
            icon={<Settings2 className="h-4 w-4" />}
            title="More details"
            description="Optional specs — interior, drivetrain, MPG, title status."
            collapsible
            open={moreOpen}
            onToggle={() => setMoreOpen((v) => !v)}
          >
            {moreOpen && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Interior color">
                    <SoftInput
                      value={form.interiorColor}
                      onChange={(e) => set("interiorColor", e.target.value)}
                      placeholder="e.g. Black leather"
                    />
                  </Field>
                  <Field label="Fuel type">
                    <Select
                      value={form.fuelType}
                      onValueChange={(v) => set("fuelType", v as FuelType)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select fuel type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Gasoline">Gasoline</SelectItem>
                        <SelectItem value="Diesel">Diesel</SelectItem>
                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                        <SelectItem value="Plug-in Hybrid">Plug-in Hybrid</SelectItem>
                        <SelectItem value="Electric">Electric</SelectItem>
                        <SelectItem value="Flex Fuel">Flex Fuel</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Transmission">
                    <Select
                      value={form.transmission}
                      onValueChange={(v) => set("transmission", v as TransmissionType)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select transmission" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Automatic">Automatic</SelectItem>
                        <SelectItem value="Manual">Manual</SelectItem>
                        <SelectItem value="CVT">CVT</SelectItem>
                        <SelectItem value="Dual-Clutch">Dual-Clutch</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Drive train">
                    <Select
                      value={form.driveTrain}
                      onValueChange={(v) => set("driveTrain", v as DriveTrainType)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select drive train" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FWD">FWD</SelectItem>
                        <SelectItem value="RWD">RWD</SelectItem>
                        <SelectItem value="AWD">AWD</SelectItem>
                        <SelectItem value="4WD">4WD</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Cylinders">
                    <SoftInput
                      value={form.cylinders}
                      onChange={(e) => set("cylinders", e.target.value)}
                      placeholder="e.g. 4"
                    />
                  </Field>
                  <Field label="Engine">
                    <SoftInput
                      value={form.engine}
                      onChange={(e) => set("engine", e.target.value)}
                      placeholder="e.g. 2.5L I4"
                    />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="City MPG">
                    <SoftInput
                      type="number"
                      value={form.cityMpg}
                      onChange={(e) => set("cityMpg", e.target.value)}
                      placeholder="e.g. 28"
                    />
                  </Field>
                  <Field label="Highway MPG">
                    <SoftInput
                      type="number"
                      value={form.highwayMpg}
                      onChange={(e) => set("highwayMpg", e.target.value)}
                      placeholder="e.g. 35"
                    />
                  </Field>
                </div>
                <Field label="Title status">
                  <SoftInput
                    value={form.titleStatus}
                    onChange={(e) => set("titleStatus", e.target.value)}
                    placeholder="e.g. Clean, Salvage, Rebuilt"
                  />
                </Field>
              </div>
            )}
          </FormSection>

          {/* AI-derived block (edit mode only) */}
          {mode === "edit" && initial && (
            <FormSection
              icon={<Sparkles className="h-4 w-4 text-ai" />}
              title="AI-derived insights"
              description="Computed from lead activity — read only."
              tone="ai"
            >
              <div className="grid grid-cols-3 gap-3 text-[13px]">
                <ReadOnlyStat label="Hotness" value={String(initial.hotness)} />
                <ReadOnlyStat label="Total leads" value={String(initial.leads)} />
                <ReadOnlyStat label="This week" value={String(initial.leadsThisWeek)} />
              </div>
              <div className="mt-3 text-[13px]">
                <span className="text-muted-foreground">Recommended action: </span>
                <span className="font-medium text-foreground">
                  {initial.recommendedAction?.label ?? "None"}
                </span>
              </div>
            </FormSection>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-border bg-background px-7 py-5">
          <div>
            {mode === "edit" && onDelete && (
              <Button
                variant="ghost"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={!isValid}
              onClick={handleSave}
              className="bg-ai text-ai-foreground hover:bg-ai/90"
            >
              Save vehicle
            </Button>
          </div>
        </div>

        <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete vehicle?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes it from your session inventory. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  if (initial && onDelete) onDelete(initial.id);
                  setConfirmDelete(false);
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}

/* ---------- Helper components ---------- */

function FormSection({
  icon,
  title,
  description,
  required,
  tone,
  collapsible,
  open,
  onToggle,
  headerAction,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  required?: boolean;
  tone?: "default" | "ai";
  collapsible?: boolean;
  open?: boolean;
  onToggle?: () => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  const header = (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
            tone === "ai"
              ? "border-ai/30 bg-ai/10 text-ai"
              : "border-border bg-muted text-foreground",
          )}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[14px] font-semibold leading-tight text-foreground">
            {title}
            {required && <span className="text-warning">*</span>}
          </div>
          {description && (
            <div className="mt-0.5 text-[12px] text-muted-foreground leading-snug">
              {description}
            </div>
          )}
        </div>
      </div>
      {collapsible ? (
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform mt-1.5",
            open && "rotate-180",
          )}
        />
      ) : headerAction ? (
        <div className="mt-1">{headerAction}</div>
      ) : null}
    </div>
  );

  return (
    <section
      className={cn(
        "rounded-xl border bg-card shadow-sm overflow-hidden",
        tone === "ai" ? "border-ai/25" : "border-border",
      )}
    >
      {collapsible ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="w-full text-left px-5 py-4 hover:bg-muted/40 transition-colors"
        >
          {header}
        </button>
      ) : (
        <div className="px-5 py-4 border-b border-border/60">{header}</div>
      )}
      {(!collapsible || open) && <div className="px-5 py-5">{children}</div>}
    </section>
  );
}

function SwitchRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {description && (
          <div className="text-[11.5px] text-muted-foreground leading-snug mt-0.5">
            {description}
          </div>
        )}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm">
        {label}
        {required && <span className="text-warning ml-0.5">*</span>}
      </Label>
      {children}
      {error ? (
        <div className="text-[12px] text-warning mt-1">{error}</div>
      ) : hint ? (
        <div className="text-[12px] text-muted-foreground mt-1">{hint}</div>
      ) : null}
    </div>
  );
}

function SoftInput({
  invalid,
  className,
  ...props
}: React.ComponentProps<"input"> & { invalid?: boolean }) {
  return (
    <Input
      {...props}
      className={cn(invalid && "border-warning/60 focus-visible:ring-warning/40", className)}
    />
  );
}

function PrefixInput({
  prefix,
  value,
  onChange,
  onBlur,
  invalid,
  type = "text",
}: {
  prefix: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  type?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center rounded-md border bg-transparent focus-within:ring-1",
        invalid
          ? "border-warning/60 focus-within:ring-warning/40"
          : "border-input focus-within:ring-ring",
      )}
    >
      <span className="pl-3 text-sm text-muted-foreground">{prefix}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className="flex-1 bg-transparent px-2 py-1 h-9 text-sm outline-none text-foreground"
      />
    </div>
  );
}

function SuffixInput({
  suffix,
  value,
  onChange,
  onBlur,
  invalid,
  type = "text",
}: {
  suffix: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
  type?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center rounded-md border bg-transparent focus-within:ring-1",
        invalid
          ? "border-warning/60 focus-within:ring-warning/40"
          : "border-input focus-within:ring-ring",
      )}
    >
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className="flex-1 bg-transparent px-3 py-1 h-9 text-sm outline-none text-foreground"
      />
      <span className="pr-3 text-sm text-muted-foreground">{suffix}</span>
    </div>
  );
}

function ReadOnlyStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="font-medium text-foreground tabular-nums">{value}</div>
    </div>
  );
}

function Segmented({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; icon?: React.ReactNode }[];
}) {
  return (
    <div className="inline-flex rounded-md border border-border bg-muted p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium rounded-[5px] transition-colors",
            value === o.value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function FileDrop({
  accept,
  multiple,
  invalid,
  file,
  onFile,
  onFiles,
  onClear,
  label,
  icon,
}: {
  accept?: string;
  multiple?: boolean;
  invalid?: boolean;
  file?: File | null;
  onFile?: (file: File) => void;
  onFiles?: (files: File[]) => void;
  onClear?: () => void;
  label: string;
  icon?: React.ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    if (multiple && onFiles) onFiles(Array.from(list));
    else if (onFile) onFile(list[0]);
  };

  if (file && !multiple) {
    return (
      <div
        className={cn(
          "flex items-center justify-between rounded-md border bg-card px-3 py-2.5 text-sm",
          invalid ? "border-warning/60" : "border-border",
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon ?? <FileText className="h-4 w-4 text-muted-foreground shrink-0" />}
          <span className="truncate">{file.name}</span>
          <span className="text-[11px] text-muted-foreground shrink-0">
            {(file.size / (1024 * 1024)).toFixed(1)} MB
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="text-[12px] text-ai hover:underline"
            onClick={() => inputRef.current?.click()}
          >
            Replace
          </button>
          {onClear && (
            <button
              type="button"
              className="ml-2 text-muted-foreground hover:text-foreground"
              onClick={onClear}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={cn(
        "w-full flex flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-4 py-6 text-sm transition-colors",
        dragOver
          ? "border-ai bg-ai/5 text-foreground"
          : invalid
            ? "border-warning/60 text-muted-foreground hover:text-foreground"
            : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30",
      )}
    >
      <div className="flex items-center gap-2">
        {icon ?? <Upload className="h-4 w-4" />}
        <span>{label}</span>
      </div>
      <span className="text-[11px] text-muted-foreground">
        {accept ? `Accepts ${accept}` : "Any file type"}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </button>
  );
}
