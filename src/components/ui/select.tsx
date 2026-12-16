import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * The DA's native select: the same capsule as the input.
 */
function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="select"
      className={cn(
        "flex min-h-12 w-full min-w-0 appearance-none rounded-capsule border border-solid border-input bg-blanc px-6 font-sans text-champ text-taupe transition-[border-color] duration-200 ease-out focus-visible:border-sauge focus-visible:outline-none aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Select }
