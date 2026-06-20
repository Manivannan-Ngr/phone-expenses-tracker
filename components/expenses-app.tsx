"use client"

import { useState } from "react"
import { format } from "date-fns"
import { BottomNav } from "@/components/bottom-nav"
import { ExpenseDialog } from "@/components/expense-dialog"
import { DashboardScreen } from "@/components/screens/dashboard-screen"
import { TransactionsScreen } from "@/components/screens/transactions-screen"
import { InsightsScreen } from "@/components/screens/insights-screen"
import { BudgetsScreen } from "@/components/screens/budgets-screen"
import { MoreScreen } from "@/components/screens/more-screen"
import { useStore } from "@/lib/store"

const TITLES: Record<string, string> = {
  home: "Expenses",
  transactions: "Transactions",
  insights: "Insights",
  budgets: "Budgets",
  more: "More",
}

export function ExpensesApp() {
  const { ready } = useStore()
  const [tab, setTab] = useState("home")
  const [addOpen, setAddOpen] = useState(false)

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col bg-background">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            {tab === "home" ? (
              <p className="text-sm text-muted-foreground">
                {format(new Date(), "EEEE, MMM d")}
              </p>
            ) : null}
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {TITLES[tab] ?? "Expenses"}
            </h1>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            EX
          </span>
        </div>
      </header>

      <main className="flex-1 pt-4">
        {!ready ? (
          <div className="px-4">
            <div className="h-40 animate-pulse rounded-3xl bg-muted" />
          </div>
        ) : (
          <>
            {tab === "home" && <DashboardScreen onNavigate={setTab} />}
            {tab === "transactions" && <TransactionsScreen />}
            {tab === "insights" && <InsightsScreen />}
            {tab === "budgets" && <BudgetsScreen />}
            {tab === "more" && <MoreScreen />}
          </>
        )}
      </main>

      <BottomNav
        active={tab === "transactions" ? "home" : tab}
        onChange={setTab}
        onAdd={() => setAddOpen(true)}
      />

      <ExpenseDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  )
}
