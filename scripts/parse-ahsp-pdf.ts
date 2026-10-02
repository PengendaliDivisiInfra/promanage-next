// scripts/parse-ahsp-pdf.ts
// Usage: pnpm tsx scripts/parse-ahsp-pdf.ts <input.txt> <output.csv>

import { readFileSync, writeFileSync } from "node:fs"

const [, , inPath, outPath] = process.argv
if (!inPath || !outPath) {
  console.error("Usage: pnpm tsx scripts/parse-ahsp-pdf.ts <input.txt> <output.csv>")
  process.exit(1)
}

const raw = readFileSync(inPath, "utf-8")
const blocks = raw.split(/^##\s+/m).slice(1)

type Row = {
  ahsp_code: string
  description: string
  unit: string
  sda_category: string
  overhead_pct: number
  smkk_pct: number
  component_type: "Bahan" | "Upah" | "Alat"
  hsd_code: string
  coefficient: number
}

const rows: Row[] = []

function inferCategory(code: string): string {
  const m = code.match(/^A\.[123]\.(\d{2})/)
  if (!m) return "SDA-01"
  const n = Number(m[1])
  return "SDA-" + String(n).padStart(2, "0")
}

function inferType(hsdCode: string): "Bahan" | "Upah" | "Alat" {
  if (hsdCode.startsWith("L.")) return "Upah"
  if (hsdCode.startsWith("M.")) return "Bahan"
  return "Alat"
}

function inferUnit(desc: string): string {
  const m = desc.match(/^1\s+(m3|m2|m'|kg|buah|bh|unit|LS|batang|lembar|titik|jam|hari|set|pohon|m|mm|cm)/i)
  return m ? m[1] : "unit"
}

for (const block of blocks) {
  const [headerLine, ...rest] = block.split(/\r?\n/)
  const hdr = headerLine.match(/^([A-Z][\d.]+[a-z\d.]*)\s+(.+)$/)
  if (!hdr) continue
  const code = hdr[1]
  const title = hdr[2].trim()

  const compRegex =
    /(L\.\d{2}|M\.[\w.]+|E\.[\w.]+|To\.[\w.]+)\s+[A-Za-z0-9 ().,/Ø'"°-]+\s+(OH|OJ|Hari|Jam|m3|m2|m'|kg|buah|bh|unit|LS|batang|lembar|titik|set|pohon|m|mm|cm)\s+([\d.,]+)/gi

  let m: RegExpExecArray | null
  let count = 0
  while ((m = compRegex.exec(rest.join("\n"))) !== null) {
    const hsdCode = m[1]
    const coef = Number(m[3].replace(",", "."))
    if (!isFinite(coef) || coef <= 0) continue
    rows.push({
      ahsp_code: code,
      description: title,
      unit: inferUnit(title),
      sda_category: inferCategory(code),
      overhead_pct: 15,
      smkk_pct: 0,
      component_type: inferType(hsdCode),
      hsd_code: hsdCode,
      coefficient: coef,
    })
    count++
  }
  if (count === 0) console.warn(`[warn] No components: ${code}`)
}

const header =
  "ahsp_code,description,unit,sda_category,overhead_pct,smkk_pct,component_type,hsd_code,coefficient"
const csv = [
  header,
  ...rows.map((r) =>
    [
      r.ahsp_code,
      `"${r.description.replace(/"/g, '""')}"`,
      r.unit,
      r.sda_category,
      r.overhead_pct,
      r.smkk_pct,
      r.component_type,
      r.hsd_code,
      r.coefficient,
    ].join(","),
  ),
].join("\n")

writeFileSync(outPath, csv, "utf-8")
console.log(`OK parsed ${rows.length} rows -> ${outPath}`)