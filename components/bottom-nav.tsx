"use client"

import { Home, PieChart, Plus, Wallet, Settings2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface NavItem {
  id: string
  label: string
  icon: typeof Home
}

const ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "insights", label: "Insights", icon: PieChart },
  { id: "budgets", label: "Budgets", icon: Wallet },
  { id: "more", label: "More", icon: Settings2 },
]

export function BottomNav({
  active,
  onChange,
  onAdd,
}: {
  active: string
  onChange: (id: string) => void
  onAdd: () => void
}) {
  const left = ITEMS.slice(0, 2)
  const right = ITEMS.slice(2)

  return (
    <nav className="sticky bottom-0 z-20 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="relative mx-auto flex h-16 max-w-md items-center justify-between px-6 pb-[env(safe-area-inset-bottom)]">
        <div className="flex flex-1 justify-around">
          {left.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={active === item.id}
              onClick={() => onChange(item.id)}
            />
          ))}
        </div>

        <div className="w-16" aria-hidden="true" />
        <button
          type="button"
          onClick={onAdd}
          aria-label="Add expense"
          className="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-95"
        >
          <Plus className="h-6 w-6" />
        </button>

        <div className="flex flex-1 justify-around">
          {right.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={active === item.id}
              onClick={() => onChange(item.id)}
            />
          ))}
        </div>
      </div>
    </nav>
  )
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: NavItem
  active: boolean
  onClick: () => void
}) {
  const Icon = item.icon
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className={cn("h-5 w-5", active && "fill-primary/15")} />
      {item.label}
    </button>
  )
}
