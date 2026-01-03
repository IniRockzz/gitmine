import { useEffect, useState } from "react";
import { Loader2, CheckCircle, X, Server, Search, Database, ArrowRight } from "lucide-react";
import { CollectionResult } from "@/lib/api";
import { cn } from "@/lib/utils";

interface CollectionDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    query: string;
    isFinished: boolean;
    result: CollectionResult | null;
}

const STEPS = [
    { id: 1, label: "Initializing collector engine...", icon: Server },
    { id: 2, label: "Querying GitHub API...", icon: Search },
    { id: 3, label: "Parsing metadata & tags...", icon: Database },
    { id: 4, label: "Indexing to vault...", icon: ArrowRight },
];

export function CollectionDrawer({ isOpen, onClose, query, isFinished, result }: CollectionDrawerProps) {
    const [currentStep, setCurrentStep] = useState(0);

    // Simulate progress
    useEffect(() => {
        if (!isOpen) {
            setCurrentStep(0);
            return;
        }

        if (isFinished) {
            setCurrentStep(STEPS.length + 1);
            return;
        }

        let step = 0;
        const interval = setInterval(() => {
            step++;
            if (step <= STEPS.length) {
                setCurrentStep(step);
            }
        }, 800); // Advance step every 800ms to simulate work

        return () => clearInterval(interval);
    }, [isOpen, isFinished]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm border-l border-zinc-800 bg-zinc-950 p-6 shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-zinc-100 uppercase tracking-wider">Collector Status</h3>
                {!isFinished && <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />}
                {isFinished && (
                    <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
                        <X size={20} />
                    </button>
                )}
            </div>

            <div className="mb-8">
                <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2">Target</p>
                <div className="text-xl font-mono text-cyan-400 truncate">"{query}"</div>
            </div>

            <div className="space-y-6 relative">
                {/* Connector Line */}
                <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-zinc-900 -z-10" />

                {STEPS.map((step, idx) => {
                    const isActive = currentStep === idx + 1;
                    const isCompleted = currentStep > idx + 1;
                    const Icon = step.icon;

                    return (
                        <div key={step.id} className={cn("flex items-center gap-4 transition-all duration-300",
                            isActive || isCompleted ? "opacity-100" : "opacity-30"
                        )}>
                            <div className={cn(
                                "flex h-6 w-6 items-center justify-center rounded-full border-2 bg-zinc-950 transition-colors",
                                isCompleted ? "border-emerald-500 text-emerald-500" :
                                    isActive ? "border-cyan-500 text-cyan-500" : "border-zinc-800 text-zinc-800"
                            )}>
                                {isCompleted ? <CheckCircle size={12} fill="currentColor" className="text-zinc-950" /> :
                                    isActive ? <Loader2 size={12} className="animate-spin" /> :
                                        <div className="h-1 w-1 rounded-full bg-zinc-800" />}
                            </div>
                            <span className={cn(
                                "text-sm font-medium",
                                isCompleted ? "text-emerald-400" :
                                    isActive ? "text-cyan-400" : "text-zinc-500"
                            )}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>

            {isFinished && result && (
                <div className="mt-10 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800 animate-in fade-in zoom-in duration-300">
                    <h4 className="font-semibold text-zinc-200 mb-4">Collection Complete</h4>
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <ResultStat label="Found" value={result.total_found} />
                        <ResultStat label="Processed" value={result.processed} />
                        <ResultStat label="New" value={result.new_saved} highlight />
                    </div>
                    <button
                        onClick={onClose}
                        className="mt-4 w-full py-2 bg-zinc-100 text-zinc-950 rounded-lg font-medium hover:bg-zinc-200 transition-colors"
                    >
                        View Results
                    </button>
                </div>
            )}
        </div>
    );
}

function ResultStat({ label, value, highlight }: any) {
    return (
        <div className="p-2 rounded bg-zinc-900">
            <div className={cn("text-xl font-bold", highlight ? "text-emerald-400" : "text-zinc-100")}>{value}</div>
            <div className="text-[10px] text-zinc-500 uppercase">{label}</div>
        </div>
    )
}
