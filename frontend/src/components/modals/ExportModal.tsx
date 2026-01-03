import { useState } from "react";
import { Download, X, ListFilter, Star, Database } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { exportExcel, ExportOptions } from "@/lib/api";

interface ExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentQuery?: string;
}

export function ExportModal({ isOpen, onClose, currentQuery }: ExportModalProps) {
    const [scope, setScope] = useState<ExportOptions["scope"]>("all");
    const [minStars, setMinStars] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    async function handleExport() {
        setIsLoading(true);
        try {
            await exportExcel({
                scope,
                query: currentQuery,
                min_stars: minStars,
            });
            onClose();
        } catch (e) {
            console.error(e);
            // Ideally show toast here
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl animate-in fade-in zoom-in duration-200">

                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                            <Download size={20} />
                        </div>
                        <h3 className="text-xl font-semibold text-zinc-100">Export Intelligence</h3>
                    </div>
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Scope Selection */}
                    <div className="space-y-3">
                        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Export Scope</label>
                        <div className="grid grid-cols-1 gap-2">
                            <ScopeOption
                                active={scope === "all"}
                                onClick={() => setScope("all")}
                                icon={<Database size={16} />}
                                label="All Indexed Projects"
                                desc="Export everything in the database."
                            />
                            <ScopeOption
                                active={scope === "current_search"}
                                onClick={() => setScope("current_search")}
                                icon={<ListFilter size={16} />}
                                label="Current Search Results"
                                desc={`Filter by query: "${currentQuery || 'None'}"`}
                                disabled={!currentQuery}
                            />
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="space-y-3">
                        <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Filters</label>
                        <div className="flex items-center justify-between p-3 rounded-lg border border-zinc-800 bg-zinc-900/30">
                            <div className="flex items-center gap-2 text-zinc-300 font-medium text-sm">
                                <Star size={16} className="text-yellow-500" />
                                Minimum Stars
                            </div>
                            <input
                                type="number"
                                value={minStars}
                                onChange={(e) => setMinStars(Number(e.target.value))}
                                className="w-20 bg-black border border-zinc-700 rounded-md px-2 py-1 text-sm text-right focus:border-cyan-500 focus:outline-none"
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleExport}
                        disabled={isLoading}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-lg shadow-emerald-900/20 hover:shadow-emerald-900/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {isLoading ? "Generating Sheet..." : "Generate Intelligence (.xlsx)"}
                    </button>
                </div>

            </div>
        </div>
    );
}

function ScopeOption({ active, onClick, icon, label, desc, disabled }: any) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all ${active ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-zinc-900/30 border-zinc-800 hover:border-zinc-700'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <div className={`mt-0.5 ${active ? 'text-emerald-400' : 'text-zinc-500'}`}>{icon}</div>
            <div>
                <div className={`text-sm font-medium ${active ? 'text-emerald-100' : 'text-zinc-300'}`}>{label}</div>
                <div className="text-xs text-zinc-500">{desc}</div>
            </div>
        </button>
    )
}
