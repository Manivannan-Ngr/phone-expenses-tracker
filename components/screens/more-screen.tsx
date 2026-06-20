"use client"

import { useMemo, useState } from "react"
import { format, parseISO } from "date-fns"
import { Plus, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CategoryIcon } from "@/components/category-icon"
import { RecurringDialog } from "@/components/recurring-dialog"
import { CURRENCIES, convert, formatMoney } from "@/lib/currency"
import { categoryMap, useStore } from "@/lib/store"
import type { Recurring } from "@/lib/types"

const INTERVAL_LABEL: Record<string, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
}

export function MoreScreen() {
  const { data, setBaseCurrency, updateRecurring, resetAll } = useStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Recurring | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const cats = useMemo(() => categoryMap(data.categories), [data.categories])

  const monthlyRecurringTotal = data.recurring
    .filter((r) => r.active)
    .reduce((acc, r) => {
      const base = convert(r.amount, r.currency, data.baseCurrency)
      const perMonth =
        r.interval === "weekly" ? base * 4.33 : r.interval === "yearly" ? base / 12 : base
      return acc + perMonth
    }, 0)

  return (
    <div className="flex flex-col gap-5 px-4 pb-4">
      {/* Currency */}
      <section className="rounded-3xl border border-border bg-card p-4">
        <h2 className="mb-1 font-semibold text-foreground">Base currency</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Totals and budgets are shown in this currency.
        </p>
        <Select value={data.baseCurrency} onValueChange={setBaseCurrency}>
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((c) => (
              <SelectItem key={c.code} value={c.code}>
                {c.symbol} {c.code} — {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      {/* Recurring */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-foreground">Recurring</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              ~{formatMoney(monthlyRecurringTotal, data.baseCurrency)} / month
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              setEditing(null)
              setDialogOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            New
          </Button>
        </div>

        {data.recurring.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
            No recurring expenses. Add subscriptions and bills to track them
            automatically.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {data.recurring.map((r) => {
              const cat = cats.get(r.categoryId)
              return (
                <div
                  key={r.id}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(r)
                      setDialogOpen(true)
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `var(--color-${cat?.color ?? "chart-5"})` }}
                    >
                      <CategoryIcon
                        icon={cat?.icon ?? "ellipsis"}
                        className="h-5 w-5 text-white"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-foreground">
                        {r.note}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {INTERVAL_LABEL[r.interval]} · next{" "}
                        {format(parseISO(r.nextDate), "MMM d")}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-foreground">
                      {formatMoney(
                        convert(r.amount, r.currency, data.baseCurrency),
                        data.baseCurrency,
                      )}
                    </span>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={r.active}
                    aria-label={`Toggle ${r.note}`}
                    onClick={() => updateRecurring(r.id, { active: !r.active })}
                    className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
                      r.active ? "bg-primary" : "bg-muted"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-all ${
                        r.active ? "left-[1.125rem]" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Data */}
      <section className="rounded-3xl border border-border bg-card p-4">
        <h2 className="font-semibold text-foreground">Data</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Everything is stored privately on this device.
        </p>
        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive"
          onClick={() => setResetOpen(true)}
        >
          <RotateCcw className="h-4 w-4" />
          Reset to sample data
        </Button>
      </section>

      <p className="px-2 text-center text-xs text-muted-foreground">
        Expenses · private, on-device tracker
      </p>

      <RecurringDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        recurring={editing}
      />

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="max-w-sm rounded-3xl">
          <DialogHeader>
            <DialogTitle>Reset all data?</DialogTitle>
            <DialogDescription>
              This permanently clears your expenses, budgets, and recurring
              items, replacing them with the sample data. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetAll()
                setResetOpen(false)
              }}
            >
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
