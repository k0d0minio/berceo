import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

function Mark({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-capsule px-3 py-1 text-legende font-semibold text-taupe",
        className
      )}
    >
      {children}
    </span>
  )
}

export { Mark }
