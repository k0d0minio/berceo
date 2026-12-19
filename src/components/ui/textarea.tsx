import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * The DA's long-text field: Input's construction with the card radius.
 * Height and rows stay on each use.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "w-full rounded-carte border border-solid border-input bg-blanc px-6 py-4 font-sans text-champ text-texte transition-[border-color] duration-200 ease-out focus-visible:border-sauge aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
