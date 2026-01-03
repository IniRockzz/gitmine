import { Download, Save, Trash2, X, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionBarProps {
    selectedCount: number;
    onClearSelection: () => void;
    onSaveToVault?: () => void;
    onDelete?: () => void;
    onExport?: () => void;
    mode: "discovery" | "vault";
    isSaving?: boolean;
}

export function ActionBar({ selectedCount, onClearSelection, onSaveToVault, onDelete, onExport, mode, isSaving }: ActionBarProps) {
    if (selectedCount === 0 && !isSaving) return null;

    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div className={cn(
                "bg-zinc-900 border border-zinc-800 shadow-2xl shadow-black/50 rounded-full px-6 py-3 flex items-center gap-6",
                isSaving && "border-cyan-500/30 bg-zinc-900/95"
            )}>
                {isSaving ? (
                    <div className="flex items-center gap-3">
                        <Loader2 size={18} className="animate-spin text-cyan-500" />
                        <span className="text-zinc-200 font-medium text-sm">Saving {selectedCount} projects to Vault...</span>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-3 border-r border-zinc-800 pr-4">
                            <span className="bg-cyan-500 text-black text-xs font-bold px-2 py-0.5 rounded-full">
                                {selectedCount}
                            </span>
                            <span className="text-zinc-300 text-sm font-medium">Selected</span>
                            <button onClick={onClearSelection} className="text-zinc-500 hover:text-zinc-300 transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            {mode === "discovery" && onSaveToVault && (
                                <button
                                    onClick={onSaveToVault}
                                    className="flex items-center gap-2 text-sm font-semibold text-zinc-100 bg-cyan-600 hover:bg-cyan-500 px-4 py-2 rounded-full transition-all hover:scale-105 active:scale-95"
                                >
                                    <Save size={16} />
                                    Save to Vault
                                </button>
                            )}

                            {mode === "vault" && onDelete && (
                                <button
                                    onClick={() => { if (confirm(`Delete ${selectedCount} projects?`)) onDelete(); }}
                                    className="flex items-center gap-2 text-sm font-medium text-red-400 hover:text-red-300 px-3 py-2 rounded-full hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>
                            )}

                            {onExport && (
                                <button
                                    onClick={onExport}
                                    className="flex items-center gap-2 text-sm font-medium text-zinc-300 hover:text-white px-3 py-2 rounded-full hover:bg-zinc-800 transition-colors"
                                >
                                    <Download size={16} />
                                    Export Excel
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div >
    );
}
