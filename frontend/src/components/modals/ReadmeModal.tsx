import { X, BookOpen, ExternalLink, Calendar, GitFork, Star } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Repo } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

interface ReadmeModalProps {
    isOpen: boolean;
    onClose: () => void;
    repo: Repo | null;
}

export function ReadmeModal({ isOpen, onClose, repo }: ReadmeModalProps) {
    if (!isOpen || !repo) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
                onClick={onClose}
            />

            <div className="relative w-full max-w-4xl max-h-[85vh] bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/50 rounded-t-xl z-10">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-zinc-400 text-sm">{repo.owner} /</span>
                            <h2 className="text-xl font-bold text-zinc-100 truncate">{repo.name}</h2>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-zinc-400">
                            <div className="flex items-center gap-1">
                                <Star size={12} className="text-yellow-500" />
                                <span>{repo.stargazers_count.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <GitFork size={12} />
                                <span>{repo.forks_count.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Calendar size={12} />
                                <span>Updated {formatDistanceToNow(new Date(repo.pushed_at))} ago</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                            title="Open in GitHub"
                        >
                            <ExternalLink size={20} />
                        </a>
                        <button
                            onClick={onClose}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="overflow-y-auto p-6 lg:p-10 custom-scrollbar">
                    {repo.readme_content ? (
                        <div className="prose prose-invert prose-zinc max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {repo.readme_content}
                            </ReactMarkdown>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                            <BookOpen size={48} className="mb-4 opacity-20" />
                            <p>No README content available.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
