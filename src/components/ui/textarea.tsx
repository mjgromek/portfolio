import * as React from "react"
import { cn } from "cn"

import { fieldClasses } from "@/components/ui/input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("field-sizing-content min-h-28 py-3 leading-relaxed", fieldClasses, className)}
      {...props}
    />
  )
}

export { Textarea }
