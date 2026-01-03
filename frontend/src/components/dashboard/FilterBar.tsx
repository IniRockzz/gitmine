import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface FilterBarProps {
    tags: { name: string; count: number }[];
    selectedTag: string;
    onSelectTag: (tag: string) => void;
}

export function FilterBar({ tags, selectedTag, onSelectTag }: FilterBarProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    return (
        <div className="relative mb-8 group">
            <div
                ref={scrollRef}
                className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide mask-linear"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                <FilterPill
                    label="All"
                    active={selectedTag === "All"}
                    onClick={() => onSelectTag("All")}
                />
                <div className="w-[1px] h-6 bg-zinc-800 mx-1 flex-shrink-0" />
                {tags.map((tag) => (
                    <FilterPill
                        key={tag.name}
                        label={tag.name}
                        count={tag.count}
                        active={selectedTag === tag.name}
                        onClick={() => onSelectTag(tag.name)}
                    />
                ))}
            </div>
            {/* Gradient Fade for scroll hint */}
            <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-zinc-950 to-transparent pointer-events-none" />
        </div>
    );
}

function FilterPill({ label, count, active, onClick }: any) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border",
                active
                    ? "bg-zinc-100 text-zinc-950 border-zinc-100 shadow-lg shadow-white/10"
                    : "bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200"
            )}
        >
            {label}
            {count !== undefined && (
                <span className={cn("ml-2 text-xs", active ? "text-zinc-600" : "text-zinc-600")}>
                    {count}
                </span>
            )}
        </button>
    )
}
