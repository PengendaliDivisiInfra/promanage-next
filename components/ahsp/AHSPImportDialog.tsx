"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import * as XLSX from "xlsx"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Upload,
  FileSpreadsheet,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react"
import {
  importAHSPFromRows,
  type ImportAHSPRow,
} from "@/app/actions/ahsp-import"

const REQUIRED_COLUMNS = [
  "ahsp_code",
  "description",
  "unit",
  "component_type",
  "hsd_code",
  "coefficient",
] as const

const VALID_COMPONENT_TYPES = ["Bahan", "Upah", "Alat"] as const

type GroupedAHSP = {
  ahsp_code: string
  description: string
  unit: string
  sda_category?: string
  overhead_pct: number
  smkk_pct: number
  components: ImportAHSPRow[]
}

export function AHSPImportDialog() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [open, setOpen] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [rows, setRows] = useState<ImportAHSPRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)

  const grouped = useMemo<GroupedAHSP[]>(() => {
    const map = new Map<string, GroupedAHSP>()
    for (const r of rows) {
      const code = String(r.ahsp_code ?? "").trim()
      if (!code) continue
      if (!map.has(code)) {
        map.set(code, {
          ahsp_code: code,
          description: String(r.description ?? "").trim(),
          unit: String(r.unit ?? "").trim(),
          sda_category: r.sda_category,
          overhead_pct: Number(r.overhead_pct ?? 10),
          smkk_pct: Number(r.smkk_pct ?? 0),
          components: [],
        })
      }
      if (r.hsd_code && r.component_type) {
        map.get(code)!.components.push(r)
      }
    }
    return Array.from(map.values())
  }, [rows])

  const totalComponents = grouped.reduce(
    (s, g) => s + g.components.length,
    0,
  )

  const reset = useCallback(() => {
    setFileName(null)
    setRows([])
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }, [])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) reset()
  }

  const handleFile = async (file: File) => {
    setError(null)
    setRows([])
    setFileName(file.name)

    try {
      const buf = await file.arrayBuffer()
      const wb = XLSX.read(buf, { type: "array" })
      const sheetName = wb.SheetNames[0]
      if (!sheetName) throw new Error("File CSV kosong atau tidak valid.")

      const sheet = wb.Sheets[sheetName]
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
        raw: false,
      })
      if (raw.length === 0) throw new Error("Tidak ada baris data di file.")

      const normalized = raw.map((r) => {
        const out: Record<string, unknown> = {}
        for (const [k, v] of Object.entries(r)) {
          out[k.trim().replace(/^\uFEFF/, "")] = v
        }
        return out
      })

      const missing = REQUIRED_COLUMNS.filter(
        (c) => !(c in normalized[0]),
      )
      if (missing.length > 0) {
        throw new Error(
          "Kolom wajib tidak ditemukan: " + missing.join(", "),
        )
      }

      const parsed: ImportAHSPRow[] = []
      const invalidRows: string[] = []

      normalized.forEach((r, idx) => {
        const ahsp_code = String(r.ahsp_code ?? "").trim()
        const hsd_code = String(r.hsd_code ?? "").trim()
        const component_type = String(r.component_type ?? "").trim()

        if (!ahsp_code) {
          invalidRows.push("baris " + (idx + 2) + ": ahsp_code kosong")
          return
        }
        if (!hsd_code || !component_type) return

        if (
          !VALID_COMPONENT_TYPES.includes(
            component_type as (typeof VALID_COMPONENT_TYPES)[number],
          )
        ) {
          invalidRows.push(
            "baris " +
              (idx + 2) +
              ": component_type harus Bahan/Upah/Alat (dapat: " +
              component_type +
              ")",
          )
          return
        }

        parsed.push({
          ahsp_code,
          description: String(r.description ?? "").trim(),
          unit: String(r.unit ?? "").trim(),
          sda_category: r.sda_category
            ? String(r.sda_category).trim()
            : undefined,
          overhead_pct: r.overhead_pct ? Number(r.overhead_pct) : undefined,
          smkk_pct: r.smkk_pct ? Number(r.smkk_pct) : undefined,
          component_type:
            component_type as ImportAHSPRow["component_type"],
          hsd_code,
          coefficient: Number(r.coefficient ?? 0),
        })
      })

      if (invalidRows.length > 0) {
        throw new Error(
          invalidRows.slice(0, 5).join("; ") +
            (invalidRows.length > 5
              ? " (+" + (invalidRows.length - 5) + " lainnya)"
              : ""),
        )
      }
      if (parsed.length === 0) {
        throw new Error("Tidak ada baris komponen valid di file.")
      }

      setRows(parsed)
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Gagal membaca file CSV."
      setError(msg)
      toast.error("Gagal membaca CSV", { description: msg })
    }
  }

  const handleImport = async () => {
    console.log("[AHSPImport] handleImport START, rows:", rows.length)
    if (rows.length === 0) return
    setImporting(true)
    try {
      const result = await importAHSPFromRows(rows)
      console.log("[AHSPImport] result:", result)

      if (!result.ok) {
        const first = result.errors[0]?.message ?? "Import gagal."
        toast.error("Import selesai dengan error", {
          description:
            first +
            (result.errors.length > 1
              ? " (+" + (result.errors.length - 1) + " error lain)"
              : ""),
        })
        return
      }

      toast.success("Import AHSP berhasil", {
        description:
          result.ahsp_created +
          " AHSP baru, " +
          result.components_added +
          " komponen.",
      })
      setOpen(false)
      reset()
      router.refresh()
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Import gagal."
      console.error("[AHSPImport] error:", e)
      toast.error("Import gagal", { description: msg })
    } finally {
      setImporting(false)
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Upload className="mr-2 h-4 w-4" />
        Import AHSP
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-2xl flex max-h-[90vh] flex-col gap-4">
          <DialogHeader className="shrink-0">
            <DialogTitle>Import AHSP dari CSV</DialogTitle>
            <DialogDescription>
              Unggah file CSV dengan header: ahsp_code, description, unit,
              sda_category, overhead_pct, smkk_pct, component_type, hsd_code,
              coefficient. component_type wajib Bahan/Upah/Alat.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-0 space-y-4 overflow-y-auto pr-1">
            <div>
              <Input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls,text/csv"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void handleFile(f)
                }}
              />
              {fileName ? (
                <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  {fileName}
                </p>
              ) : null}
            </div>

            {error ? (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            {grouped.length > 0 ? (
              <div className="rounded-md border">
                <div className="flex items-center justify-between border-b bg-muted/40 px-3 py-2">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    Pratinjau
                  </span>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{grouped.length} AHSP</Badge>
                    <Badge variant="secondary">
                      {totalComponents} Komponen
                    </Badge>
                  </div>
                </div>
                <ScrollArea className="max-h-64">
                  <ul className="divide-y text-sm">
                    {grouped.map((g) => (
                      <li key={g.ahsp_code} className="px-3 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {g.description || g.ahsp_code}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {g.ahsp_code} · {g.unit || "-"} · OH{" "}
                              {g.overhead_pct}% · SMKK {g.smkk_pct}%
                            </p>
                          </div>
                          <Badge variant="outline" className="shrink-0">
                            {g.components.length} komponen
                          </Badge>
                        </div>
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              </div>
            ) : null}
          </div>

          <DialogFooter className="shrink-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={importing}
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleImport}
              disabled={rows.length === 0 || importing}
            >
              {importing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Import
              {grouped.length > 0 ? " (" + grouped.length + " AHSP)" : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}