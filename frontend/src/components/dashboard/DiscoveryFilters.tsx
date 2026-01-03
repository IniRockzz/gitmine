import { Star, Code2, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface DiscoveryFiltersProps {
    maxStars: number;
    setMaxStars: (stars: number) => void;
    language: string;
    setLanguage: (lang: string) => void;
    onSearch: () => void;
}

export function DiscoveryFilters({ maxStars, setMaxStars, language, setLanguage, onSearch }: DiscoveryFiltersProps) {
    const starOptions = [100, 500, 1000, 5000, 10000, 50000];
    const langOptions = ["All", "Python", "TypeScript", "JavaScript", "Rust", "Go", "Java", "C++"];

    return (
        <div className="flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
            {/* Max Stars */}
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
                <Star size={14} className="text-yellow-500" />
                <span className="text-xs text-zinc-400 font-medium">Max Stars:</span>
                <select
                    value={maxStars}
                    onChange={(e) => { setMaxStars(Number(e.target.value)); }}
                    className="bg-transparent text-sm text-zinc-200 outline-none cursor-pointer"
                >
                    {starOptions.map(opt => (
                        <option key={opt} value={opt} className="bg-zinc-900">&lt; {opt.toLocaleString()}</option>
                    ))}
                </select>
            </div>

            {/* Language */}
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2">
                <Code2 size={14} className="text-blue-500" />
                <span className="text-xs text-zinc-400 font-medium">Language:</span>
                <select
                    value={language}
                    onChange={(e) => { setLanguage(e.target.value); }}
                    className="bg-transparent text-sm text-zinc-200 outline-none cursor-pointer"
                >
                    {langOptions.map(opt => (
                        <option key={opt} value={opt} className="bg-zinc-900">{opt}</option>
                    ))}
                </select>
            </div>

            <button
                onClick={onSearch} // User clicks this to re-apply filters if needed, though we can also auto-trigger
                className="text-xs text-cyan-500 hover:text-cyan-400 font-medium px-2"
            >
                Apply
            </button>
        </div>
    );
}
