"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * The founders' tables (JAM-327). The deck shows no table: each one sits in a
 * white card of 32 px that its caller draws on the pearl page, and scrolls
 * sideways inside that card on a phone. Header cells are small taupe labels,
 * rows part on a pearl line, and no vertical rule.
 */
function Table({ className, ...props }: React.ComponentProps<"table">) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const [more, setMore] = React.useState(false)

  React.useEffect(() => {
    const el = scroller.current
    if (!el) return
    const update = () =>
      setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    update()
    el.addEventListener("scroll", update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => {
      el.removeEventListener("scroll", update)
      observer.disconnect()
    }
  }, [])

  return (
    <div className="relative w-full">
      <div
        ref={scroller}
        data-slot="table-container"
        className="relative w-full overflow-x-auto"
      >
        <table
          data-slot="table"
          className={cn("w-full caption-bottom text-sm", className)}
          {...props}
        />
      </div>
      <div
        aria-hidden="true"
        data-slot="table-scroll-sign"
        data-visible={more}
        className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-taupe/25 to-transparent opacity-0 transition-opacity data-[visible=true]:opacity-100"
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b [&_tr]:border-perle", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-perle bg-perle/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-perle transition-colors hover:bg-perle/50 has-aria-expanded:bg-perle/50 data-[state=selected]:bg-perle",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-left align-middle text-legende font-semibold whitespace-nowrap text-taupe [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-legende text-taupe", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
