import { useState, useRef, useEffect } from "react";
import { Filter, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Tag {
    name: string;
    category: string;
    count: number;
}

interface FilterPopoverProps {
    tags: Tag[];
    selectedTag: string;
    onSelectTag: (tag: string) => void;
}

export function FilterPopover({ tags, selectedTag, onSelectTag }: FilterPopoverProps) {
    const [isOpen, setIsOpen] = useState(false);
    const popoverRef = useRef<HTMLDivElement>(null);

    // Group tags by category
    const groupedTags = tags.reduce((acc, tag) => {
        const cat = tag.category || "Other";
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(tag);
        return acc;
    }, {} as Record<string, Tag[]>);

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative mb-6" ref={popoverRef}>
            {/* Trigger Button */}
            <div className="flex items-center gap-3">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200",
                        isOpen || selectedTag !== "All"
                            ? "bg-zinc-100 text-zinc-950 border-zinc-100 shadow-lg shadow-white/5"
                            : "bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200"
                    )}
                >
                    <Filter size={16} />
                    <span>{selectedTag === "All" ? "Filter Projects" : selectedTag}</span>
                    {selectedTag !== "All" && (
                        <div
                            role="button"
                            onClick={(e) => { e.stopPropagation(); onSelectTag("All"); }}
                            className="bg-zinc-300 rounded-full p-0.5 hover:bg-zinc-400 transition-colors"
                        >
                            <X size={10} className="text-zinc-800" />
                        </div>
                    )}
                </button>
            </div>

            {/* Popover Content */}
            {isOpen && (
                <div className="absolute top-12 left-0 z-40 w-72 rounded-xl border border-zinc-800 bg-zinc-950/95 backdrop-blur-xl shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-100 origin-top-left">
                    <div className="max-h-[60vh] overflow-y-auto pr-1">
                        {Object.entries(groupedTags).map(([category, catTags]) => (
                            <div key={category} className="mb-4 last:mb-0">
                                <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider px-3 mb-2 mt-2">{category}</h4>
                                <div className="space-y-0.5">
                                    {catTags.map((tag) => (
                                        <button
                                            key={tag.name}
                                            onClick={() => { onSelectTag(tag.name); setIsOpen(false); }}
                                            className={cn(
                                                "flex w-full items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                                                selectedTag === tag.name
                                                    ? "bg-emerald-500/10 text-emerald-400"
                                                    : "text-zinc-300 hover:bg-zinc-900"
                                            )}
                                        >
                                            <span className="truncate">{tag.name}</span>
                                            <span className={cn("text-xs", selectedTag === tag.name ? "text-emerald-500" : "text-zinc-600")}>
                                                {tag.count}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
