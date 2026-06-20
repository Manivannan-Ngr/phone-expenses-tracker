"use client"

import { useMemo } from "react"
import { format } from "date-fns"
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  XAxis,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { CategoryIcon } from "@/components/category-icon"
import {
  breakdownByCategory,
  inMonth,
  monthlyTrend,
  sumBase,
} from "@/lib/selectors"
import { formatMoney } from "@/lib/currency"
import { useStore } from "@/lib/store"

export function InsightsScreen() {
  const { data } = useStore()
  const now = new Date()

  const monthExpenses = useMemo(() => inMonth(data.expenses, now), [data.expenses, now])
  const monthTotal = useMemo(() => sumBase(monthExpenses), [monthExpenses])
  const breakdown = useMemo(
    () => breakdownByCategory(monthExpenses, data.categories),
    [monthExpenses, data.categories],
  )
  const months = useMemo(() => monthlyTrend(data.expenses, now, 6), [data.expenses, now])

  const avgPerDay = monthTotal / now.getDate()
  const dailyData = months.map((m) => ({ ...m }))

  const pieData = breakdown.map((b) => ({
    name: b.category.name,
    value: Number(b.total.toFixed(2)),
    color: `var(--color-${b.category.color})`,
  }))

  return (
    <div className="flex flex-col gap-5 px-4 pb-4">
      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        <Stat
          label={`Total · ${format(now, "MMM")}`}
          value={formatMoney(monthTotal, data.baseCurrency)}
        />
        <Stat
          label="Avg / day"
          value={formatMoney(avgPerDay || 0, data.baseCurrency)}
        />
      </div>

      {/* Monthly trend */}
      <section className="rounded-3xl border border-border bg-card p-4">
        <h2 className="mb-3 font-semibold text-foreground">Last 6 months</h2>
        <ChartContainer
          config={{ total: { label: "Spent", color: "var(--color-chart-1)" } }}
          className="h-44 w-full"
        >
          <BarChart data={dailyData} margin={{ left: 0, right: 0, top: 4 }}>
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(v) => formatMoney(Number(v), data.baseCurrency)}
                />
              }
            />
            <Bar dataKey="total" fill="var(--color-chart-1)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </section>

      {/* Category breakdown */}
      <section className="rounded-3xl border border-border bg-card p-4">
        <h2 className="mb-1 font-semibold text-foreground">
          Spending by category
        </h2>
        {breakdown.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No spending this month yet.
          </p>
        ) : (
          <>
            <ChartContainer
              config={{ value: { label: "Amount" } }}
              className="mx-auto h-48"
            >
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(v, name) => (
                        <span className="flex w-full justify-between gap-3">
                          <span className="text-muted-foreground">{name}</span>
                          <span className="font-medium tabular-nums">
                            {formatMoney(Number(v), data.baseCurrency)}
                          </span>
                        </span>
                      )}
                    />
                  }
                />
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={84}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>

            <div className="mt-2 flex flex-col gap-2">
              {breakdown.map((b) => (
                <div key={b.category.id} className="flex items-center gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `var(--color-${b.category.color})` }}
                  >
                    <CategoryIcon
                      icon={b.category.icon}
                      className="h-4 w-4 text-white"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between">
                      <span className="truncate text-sm font-medium text-foreground">
                        {b.category.name}
                      </span>
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {formatMoney(b.total, data.baseCurrency)}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${b.pct}%`,
                          backgroundColor: `var(--color-${b.category.color})`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  )
}
