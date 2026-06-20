import { ExpensesApp } from "@/components/expenses-app"
import { StoreProvider } from "@/lib/store"

export default function Home() {
  return (
    <StoreProvider>
      <ExpensesApp />
    </StoreProvider>
  )
}
