"use client"

import { useMemo, useState } from "react"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CategoryIcon } from "@/components/category-icon"
import { CategoryDialog } from "@/components/category-dialog"
import { inMonth } from "@/lib/selectors"
import { formatMoney } from "@/lib/currency"
import { useStore } from "@/lib/store"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"

export function BudgetsScreen() {
  const { data } = useStore()
  const now = new Date()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  const spentByCat = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of inMonth(data.expenses, now)) {
      map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + e.baseAmount)
    }
    return map
  }, [data.expenses, now])

  const totalBudget = data.categories.reduce((a, c) => a + c.budget, 0)
  const totalSpent = [...spentByCat.values()].reduce((a, b) => a + b, 0)
  const remaining = totalBudget - totalSpent

  return (
    <div className="flex flex-col gap-5 px-4 pb-4">
      <section className="rounded-3xl border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">
          Budget remaining · {format(now, "MMMM")}
        </p>
        <p
          className={cn(
            "mt-1 text-3xl font-bold tabular-nums",
            remaining < 0 ? "text-destructive" : "text-foreground",
          )}
        >
          {formatMoney(remaining, data.baseCurrency)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          {formatMoney(totalSpent, data.baseCurrency)} of{" "}
          {formatMoney(totalBudget, data.baseCurrency)} spent
        </p>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Categories</h2>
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

        <div className="flex flex-col gap-2">
          {data.categories.map((c) => {
            const spent = spentByCat.get(c.id) ?? 0
            const hasBudget = c.budget > 0
            const pct = hasBudget ? Math.min((spent / c.budget) * 100, 100) : 0
            const over = hasBudget && spent > c.budget
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setEditing(c)
                  setDialogOpen(true)
                }}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3 text-left transition-colors hover:bg-muted"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `var(--color-${c.color})` }}
                  >
                    <CategoryIcon icon={c.icon} className="h-5 w-5 text-white" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{c.name}</p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {hasBudget
                        ? `${formatMoney(spent, data.baseCurrency)} / ${formatMoney(c.budget, data.baseCurrency)}`
                        : `${formatMoney(spent, data.baseCurrency)} spent`}
                    </p>
                  </div>
                  {over ? (
                    <span className="shrink-0 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                      Over
                    </span>
                  ) : hasBudget ? (
                    <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                      {pct.toFixed(0)}%
                    </span>
                  ) : null}
                </div>
                {hasBudget ? (
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: over
                          ? "var(--color-destructive)"
                          : `var(--color-${c.color})`,
                      }}
                    />
                  </div>
                ) : null}
              </button>
            )
          })}
        </div>
      </section>

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
      />
    </div>
  )
}
