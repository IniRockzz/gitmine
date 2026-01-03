import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Repo, downloadProjectZip, cloneProject } from "@/lib/api";
import { Star, GitFork, Calendar, ExternalLink, Code2, Download, Check, Save, Zap, Clock, Trash2, HardDrive } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { CloneModal } from "@/components/modals/CloneModal";

interface ProjectCardProps {
    repo: Repo;
    isSelected?: boolean;
    onToggleSelect?: () => void;
    isSaved?: boolean;
    onSave?: () => void;
    onRead?: () => void;
    onDelete?: () => void;
}

export function ProjectCard({ repo, isSelected, onToggleSelect, isSaved = true, onSave, onRead, onDelete }: ProjectCardProps) {
    const [isCloneOpen, setIsCloneOpen] = useState(false);

    // Simple heuristic for "Hot" badge
    const isHot = repo.stargazers_count > 1000 || repo.forks_count > 100;

    const handleDownloadZip = () => {
        window.location.href = downloadProjectZip(repo.id);
    };

    const handleClone = async (path: string) => {
        try {
            await cloneProject(repo.id, path);
            alert(`Successfully cloned ${repo.name} to ${path}`);
            setIsCloneOpen(false);
        } catch (err: any) {
            alert(`Clone failed: ${err.message}`);
        }
    };

    return (
        <>
            <CloneModal
                isOpen={isCloneOpen}
                onClose={() => setIsCloneOpen(false)}
                onClone={handleClone}
                projectName={repo.name}
            />

            <Card className={cn(
                "group relative flex flex-col h-full bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 transition-all duration-300",
                isSelected && "border-cyan-500/50 bg-cyan-950/10"
            )}>
                {/* Selection Checkbox (Visible on hover or if selected) */}
                {onToggleSelect && (
                    <div className={cn(
                        "absolute top-4 left-4 z-20 transition-opacity duration-200",
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    )}>
                        <div
                            onClick={(e) => { e.stopPropagation(); onToggleSelect(); }}
                            className={cn(
                                "w-5 h-5 rounded border flex items-center justify-center cursor-pointer",
                                isSelected ? "bg-cyan-500 border-cyan-500 text-black" : "bg-zinc-900 border-zinc-600 hover:border-zinc-400"
                            )}
                        >
                            {isSelected && <Check size={12} strokeWidth={4} />}
                        </div>
                    </div>
                )}

                <CardHeader className="pb-3 pl-12">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-lg text-zinc-100 group-hover:text-cyan-400 transition-colors truncate max-w-[200px]" title={repo.full_name}>
                                    {repo.name}
                                </h3>
                                {isHot && (
                                    <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium bg-amber-500/10 text-amber-500 ring-1 ring-inset ring-amber-500/20">
                                        <Zap className="h-3 w-3" />
                                        Hot
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-zinc-500">{repo.owner}</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-zinc-400">
                            <Star className="h-4 w-4 fill-yellow-500/20 text-yellow-500" />
                            <span className="text-sm font-medium text-zinc-300">
                                {Intl.NumberFormat('en-US', { notation: "compact" }).format(repo.stargazers_count)}
                            </span>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 pb-3">
                    <p className="text-sm text-zinc-400 line-clamp-2 min-h-[40px] mb-4">
                        {repo.description || "No description provided."}
                    </p>

                    <div className="flex flex-wrap gap-2">
                        {/* Tech Stack Pills - Limiting to 3 for clean design */}
                        {repo.language && (
                            <Badge variant="primary">{repo.language}</Badge>
                        )}
                        {/* Placeholder for future detailed tags */}
                        <Badge variant="outline">Web</Badge>
                        <Badge variant="outline">Starter</Badge>
                    </div>
                </CardContent>

                <CardFooter className="border-t border-zinc-800/50 bg-zinc-900/30 p-3 mt-auto">
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500" title={`Updated ${repo.pushed_at}`}>
                            <Clock className="h-3 w-3" />
                            <span>{repo.updated_at.split('T')[0]}</span>
                        </div>

                        <div className="flex gap-2">
                            {onRead && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); onRead(); }}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md border border-zinc-700 transition-colors"
                                >
                                    <Code2 size={12} />
                                    Readme
                                </button>
                            )}

                            {/* Vault Actions: Download & Clone */}
                            {isSaved && onDelete && (
                                <>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDownloadZip(); }}
                                        className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-green-400 transition-colors"
                                        title="Download ZIP"
                                    >
                                        <Download size={14} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setIsCloneOpen(true); }}
                                        className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-purple-400 transition-colors"
                                        title="Clone to Local Disk"
                                    >
                                        <HardDrive size={14} />
                                    </button>
                                </>
                            )}

                            {onDelete && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); if (confirm('Delete from Vault?')) onDelete(); }}
                                    className="p-1.5 rounded-md bg-zinc-900/50 hover:bg-red-500/10 text-zinc-500 hover:text-red-500 border border-zinc-800 hover:border-red-500/30 transition-all"
                                    title="Remove from Vault"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}

                            {onSave && !isSaved && (
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSave(); }}
                                    className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-cyan-400 transition-colors"
                                    title="Save to Vault"
                                >
                                    <Save size={14} />
                                </button>
                            )}

                            <a
                                href={repo.html_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                                title="View on GitHub"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <ExternalLink size={14} />
                            </a>
                        </div>
                    </div>
                </CardFooter>
            </Card>
        </>
    );
}

export function ProjectCardSkeleton() {
    return (
        <Card className="h-[220px]">
            <CardHeader className="pb-3">
                <div className="flex justify-between">
                    <div className="space-y-1">
                        <div className="h-5 w-32 bg-zinc-800 animate-pulse rounded" />
                        <div className="h-3 w-20 bg-zinc-800/50 animate-pulse rounded" />
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-4 w-full bg-zinc-800/50 animate-pulse rounded mb-2" />
                <div className="h-4 w-3/4 bg-zinc-800/50 animate-pulse rounded mb-4" />
                <div className="flex gap-2">
                    {/* Readme Button */}
                    {/* This snippet was provided in the instruction but seems to be intended for ProjectCard,
                        as ProjectCardSkeleton does not have onRead prop.
                        Keeping it commented out or removing it for skeleton as it doesn't fit.
                        If the intent was to add a skeleton for the Readme button, it would be a div.
                    */}
                    {/* {onRead && (
                         <button
                            onClick={(e) => { e.stopPropagation(); onRead(); }}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md border border-zinc-700 transition-colors"
                        >
                            <Code2 size={12} />
                            Readme
                        </button>
                    )} */}

                    {/* Delete Button (Vault only) */}
                    {/* This snippet was provided in the instruction but seems to be intended for ProjectCard,
                        as ProjectCardSkeleton does not have onDelete prop.
                        Keeping it commented out or removing it for skeleton as it doesn't fit.
                        If the intent was to add a skeleton for the Delete button, it would be a div.
                    */}
                    {/* {onDelete && (
                        <button
                            onClick={(e) => { e.stopPropagation(); if(confirm('Delete this project?')) onDelete(); }}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-900/50 hover:bg-red-500/10 text-zinc-500 hover:text-red-500 rounded-md border border-zinc-800 hover:border-red-500/30 transition-all ml-auto"
                            title="Remove from Vault"
                        >
                            <Trash2 size={12} />
                        </button>
                    )} */}

                    {/* Placeholder for skeleton buttons */}
                    <div className="h-5 w-16 bg-zinc-800 animate-pulse rounded" />
                    <div className="h-5 w-16 bg-zinc-800 animate-pulse rounded" />
                </div>
            </CardContent>
        </Card>
    )
}
