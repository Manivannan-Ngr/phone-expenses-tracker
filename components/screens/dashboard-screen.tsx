"use client"

import { useMemo, useState } from "react"
import { format } from "date-fns"
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react"
import { Area, AreaChart, ResponsiveContainer } from "recharts"
import { TransactionRow } from "@/components/transaction-row"
import { ExpenseDialog } from "@/components/expense-dialog"
import {
  breakdownByCategory,
  dailyTrend,
  inMonth,
  monthlyTrend,
  sumBase,
} from "@/lib/selectors"
import { formatMoney } from "@/lib/currency"
import { categoryMap, useStore } from "@/lib/store"
import type { Expense } from "@/lib/types"
import { cn } from "@/lib/utils"

export function DashboardScreen({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { data } = useStore()
  const [editing, setEditing] = useState<Expense | null>(null)
  const now = new Date()

  const cats = useMemo(() => categoryMap(data.categories), [data.categories])
  const monthExpenses = useMemo(
    () => inMonth(data.expenses, now).sort((a, b) => b.createdAt - a.createdAt),
    [data.expenses, now],
  )
  const monthTotal = useMemo(() => sumBase(monthExpenses), [monthExpenses])
  const trend = useMemo(() => dailyTrend(data.expenses, now), [data.expenses, now])
  const months = useMemo(() => monthlyTrend(data.expenses, now, 2), [data.expenses, now])
  const top = useMemo(
    () => breakdownByCategory(monthExpenses, data.categories).slice(0, 3),
    [monthExpenses, data.categories],
  )

  const prev = months[0]?.total ?? 0
  const deltaPct = prev > 0 ? ((monthTotal - prev) / prev) * 100 : 0
  const up = deltaPct > 0
  const totalBudget = data.categories.reduce((a, c) => a + c.budget, 0)
  const budgetPct = totalBudget > 0 ? Math.min((monthTotal / totalBudget) * 100, 100) : 0

  const recent = monthExpenses.slice(0, 5)

  return (
    <div className="flex flex-col gap-5 px-4 pb-4">
      {/* Hero card */}
      <section className="relative overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-lg shadow-primary/20">
        <div className="relative z-10">
          <p className="text-sm font-medium text-primary-foreground/80">
            Spent in {format(now, "MMMM")}
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
            {formatMoney(monthTotal, data.baseCurrency)}
          </p>
          <div className="mt-2 flex items-center gap-1.5 text-sm">
            <span
              className={cn(
                "flex items-center gap-1 rounded-full bg-primary-foreground/15 px-2 py-0.5 font-medium",
              )}
            >
              {up ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {prev > 0 ? `${Math.abs(deltaPct).toFixed(0)}%` : "—"}
            </span>
            <span className="text-primary-foreground/80">vs last month</span>
          </div>

          {totalBudget > 0 ? (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-primary-foreground/80">
                <span>Monthly budget</span>
                <span className="tabular-nums">
                  {formatMoney(monthTotal, data.baseCurrency, { compact: true })} /{" "}
                  {formatMoney(totalBudget, data.baseCurrency, { compact: true })}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-primary-foreground/20">
                <div
                  className="h-full rounded-full bg-primary-foreground transition-all"
                  style={{ width: `${budgetPct}%` }}
                />
              </div>
            </div>
          ) : null}
        </div>
        {/* sparkline */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 opacity-30">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="total"
                stroke="currentColor"
                strokeWidth={2}
                fill="url(#heroFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Top categories */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Top categories</h2>
          <button
            type="button"
            onClick={() => onNavigate("insights")}
            className="flex items-center gap-0.5 text-sm font-medium text-primary"
          >
            Insights
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {top.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card p-4 text-center text-sm text-muted-foreground">
            No spending yet this month.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {top.map((b) => (
              <div
                key={b.category.id}
                className="rounded-2xl border border-border bg-card p-3"
              >
                <span
                  className="mb-2 flex h-8 w-8 items-center justify-center rounded-full"
                  style={{ backgroundColor: `var(--color-${b.category.color})` }}
                >
                  <span className="text-xs font-bold text-white tabular-nums">
                    {b.pct.toFixed(0)}%
                  </span>
                </span>
                <p className="truncate text-xs text-muted-foreground">
                  {b.category.name}
                </p>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  {formatMoney(b.total, data.baseCurrency, { compact: true })}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent transactions */}
      <section>
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Recent</h2>
          <button
            type="button"
            onClick={() => onNavigate("transactions")}
            className="text-sm font-medium text-primary"
          >
            See all
          </button>
        </div>
        <div className="rounded-2xl border border-border bg-card p-1">
          {recent.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No transactions yet. Tap the + button to add one.
            </p>
          ) : (
            recent.map((e) => (
              <TransactionRow
                key={e.id}
                expense={e}
                category={cats.get(e.categoryId)}
                baseCurrency={data.baseCurrency}
                onClick={() => setEditing(e)}
              />
            ))
          )}
        </div>
      </section>

      <ExpenseDialog
        open={Boolean(editing)}
        onOpenChange={(o) => !o && setEditing(null)}
        expense={editing}
      />
    </div>
  )
}
