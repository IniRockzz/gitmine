import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import React from "react"

const badgeVariants = cva(
    "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset transition-colors",
    {
        variants: {
            variant: {
                default: "bg-zinc-800/50 text-zinc-300 ring-white/10 hover:bg-zinc-800",
                primary: "bg-cyan-500/10 text-cyan-400 ring-cyan-500/20 hover:bg-cyan-500/20",
                outline: "text-zinc-400 ring-zinc-700/50",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
