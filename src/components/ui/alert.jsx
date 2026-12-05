import * as React from "react"
import { cn } from "cn"

function Alert({ className, ...props }) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(
        "relative w-full rounded-2xl border px-4 py-3 text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Alert }
