import { useEffect, useState } from "react";
import Layout from "@/components/layout/Sidebar";
import { ProjectCard, ProjectCardSkeleton } from "@/components/dashboard/ProjectCard";
import { exportExcel, getProjects, getTopTags, Repo, searchGithub, saveToVault, getProjectDetails, deleteProject } from "@/lib/api";
import { Search, Download, RefreshCw, LayoutGrid, Database, Cloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { ExportModal } from "@/components/modals/ExportModal";
import { ReadmeModal } from "@/components/modals/ReadmeModal";
import { FilterPopover } from "@/components/dashboard/FilterPopover";
import { DiscoveryFilters } from "@/components/dashboard/DiscoveryFilters";
import { ActionBar } from "@/components/dashboard/ActionBar";

export default function Home() {
    const [activeTab, setActiveTab] = useState<"discovery" | "vault">("discovery");

    const [query, setQuery] = useState("");
    // Vault Data
    const [vaultRepos, setVaultRepos] = useState<Repo[]>([]);
    // Discovery Data
    const [searchRepos, setSearchRepos] = useState<Repo[]>([]);

    // UI State
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Discovery Filters
    const [maxStars, setMaxStars] = useState(10000);
    const [filterLanguage, setFilterLanguage] = useState("All");

    // Filters (Vault Only)
    const [sortBy, setSortBy] = useState<"stars" | "newest">("stars");
    const [selectedTag, setSelectedTag] = useState("All");
    const [tags, setTags] = useState<{ name: string; category: string; count: number }[]>([]);
    const [skip, setSkip] = useState(0);
    const [hasMore, setHasMore] = useState(true);

    // Selection State
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

    // --- LOAD VAULT ---
    useEffect(() => {
        if (activeTab === "vault") {
            setSkip(0);
            setVaultRepos([]);
            loadVaultProjects(0, true);
            loadTags();
        }
    }, [activeTab, sortBy, selectedTag]);

    async function loadTags() {
        try {
            const t = await getTopTags();
            setTags(t);
        } catch (e) {
            console.error("Failed to load tags", e);
        }
    }

    async function loadVaultProjects(offset: number = 0, replace: boolean = false, searchQuery: string = "") {
        if (replace) setLoading(true);
        try {
            const data = await getProjects(sortBy, searchQuery, selectedTag, offset);
            if (data.length < 12) setHasMore(false);
            else setHasMore(true);

            if (replace) setVaultRepos(data);
            else setVaultRepos(prev => [...prev, ...data]);
        } catch (e) {
            console.error("Failed to load vault projects", e);
        } finally {
            setLoading(false);
        }
    }

    // --- SEARCH / DISCOVERY ---
    async function handleSearch() {
        if (activeTab === "vault") {
            loadVaultProjects(0, true, query);
            return;
        }

        if (!query) return;
        setLoading(true);
        setSelectedIds(new Set());
        try {
            // Live Search (GitHub)
            const results = await searchGithub(query, maxStars, filterLanguage);
            setSearchRepos(results);
            setActiveTab("discovery");
        } catch (e) {
            console.error("Failed to search GitHub", e);
        } finally {
            setLoading(false);
        }
    }

    // --- SELECTION HANDLERS ---
    const toggleSelection = (id: number) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedIds(newSet);
    };

    const clearSelection = () => setSelectedIds(new Set());

    const handleSelectAll = () => {
        const currentList = activeTab === "discovery" ? searchRepos : vaultRepos;
        if (selectedIds.size === currentList.length && currentList.length > 0) {
            clearSelection();
        } else {
            setSelectedIds(new Set(currentList.map(r => r.id)));
        }
    };

    // --- ACTIONS ---
    const handleSaveSelected = async () => {
        const reposToSave = searchRepos.filter(r => selectedIds.has(r.id));
        if (reposToSave.length === 0) return;

        // Save concurrently
        setIsSaving(true);
        try {
            await Promise.all(reposToSave.map(r => saveToVault(r)));
            // Small delay to let user see success
            await new Promise(resolve => setTimeout(resolve, 800));

            clearSelection();
            setIsSaving(false);
            // Optional: switching to vault or showing toast
            alert(`Saved ${reposToSave.length} projects to Vault!`);
        } catch (e) {
            console.error(e);
            setIsSaving(false);
        }
    };

    const handleBatchExport = () => {
        const currentList = activeTab === "discovery" ? searchRepos : vaultRepos;
        const reposToExport = currentList.filter(r => selectedIds.has(r.id));

        if (reposToExport.length === 0) return;
        setIsExportModalOpen(true);
    };

    const handleBatchDelete = async () => {
        const reposToDelete = vaultRepos.filter(r => selectedIds.has(r.id));
        if (reposToDelete.length === 0) return;

        setIsSaving(true); // Re-use saving loading state for now, or add isDeleting
        try {
            await Promise.all(reposToDelete.map(r => deleteProject(r.id)));
            // Optimistic Update
            setVaultRepos(prev => prev.filter(r => !selectedIds.has(r.id)));
            clearSelection();
        } catch (e) {
            console.error(e);
            alert("Failed to delete some projects.");
        } finally {
            setIsSaving(false);
        }
    };

    const [viewingRepo, setViewingRepo] = useState<Repo | null>(null);

    const handleReadProject = async (repo: Repo) => {
        // Optimistically open
        setViewingRepo(repo);
        try {
            // Fetch full details (with readme)
            const details = await getProjectDetails(repo.id);
            setViewingRepo(details);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <Layout>
            <ReadmeModal
                isOpen={!!viewingRepo}
                onClose={() => setViewingRepo(null)}
                repo={viewingRepo}
            />
            <ExportModal
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                currentQuery={query}
            />

            <ActionBar
                selectedCount={selectedIds.size}
                onClearSelection={clearSelection}
                onSaveToVault={activeTab === "discovery" ? handleSaveSelected : undefined}
                onDelete={activeTab === "vault" ? handleBatchDelete : undefined}
                onExport={handleBatchExport}
                mode={activeTab}
                isSaving={isSaving}
            />

            <header className="flex flex-col mb-8">
                {/* Header Top */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-zinc-100">
                            {activeTab === "discovery" ? "Live Discovery" : "My Vault"}
                        </h1>
                        <p className="text-zinc-400 mt-1">
                            {activeTab === "discovery"
                                ? "Search GitHub in real-time. Select projects to save."
                                : "Your curated collection of high-quality repositories."}
                        </p>
                    </div>
                    {/* Tab Switcher */}
                    <div className="flex p-1 bg-zinc-900 rounded-lg border border-zinc-800">
                        <button
                            onClick={() => setActiveTab("discovery")}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all",
                                activeTab === "discovery" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
                            )}
                        >
                            <Cloud size={16} />
                            Discovery
                        </button>
                        <button
                            onClick={() => setActiveTab("vault")}
                            className={cn(
                                "flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm transition-all",
                                activeTab === "vault" ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
                            )}
                        >
                            <Database size={16} />
                            Vault
                        </button>
                    </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col gap-4">
                    <div className="relative max-w-2xl">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                            <Search size={20} />
                        </div>
                        <input
                            type="text"
                            placeholder={activeTab === "discovery" ? "Search GitHub (e.g. 'ai chatbot stars:>500')..." : "Filter your vault..."}
                            className="block w-full rounded-xl border border-zinc-800 bg-zinc-900/50 py-3 pl-10 pr-4 text-zinc-200 placeholder-zinc-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 sm:text-sm"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                    </div>

                    {/* Filters Row */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {activeTab === "vault" && (
                                <FilterPopover
                                    tags={tags}
                                    selectedTag={selectedTag}
                                    onSelectTag={setSelectedTag}
                                />
                            )}

                            {activeTab === "discovery" && (
                                <DiscoveryFilters
                                    maxStars={maxStars}
                                    setMaxStars={setMaxStars}
                                    language={filterLanguage}
                                    setLanguage={setFilterLanguage}
                                    onSearch={handleSearch}
                                />
                            )}

                            {/* Stats & Select All */}
                            {(!loading && (activeTab === "discovery" ? searchRepos : vaultRepos).length > 0) && (
                                <div className="flex items-center gap-3 ml-1">
                                    <span className="text-zinc-500 text-sm">
                                        {(activeTab === "discovery" ? searchRepos : vaultRepos).length} projects
                                    </span>
                                    <button
                                        onClick={handleSelectAll}
                                        className="text-cyan-500 text-sm font-medium hover:text-cyan-400"
                                    >
                                        {(selectedIds.size === (activeTab === "discovery" ? searchRepos : vaultRepos).length && selectedIds.size > 0)
                                            ? "Deselect All"
                                            : "Select All"}
                                    </button>
                                </div>
                            )}
                        </div>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as any)}
                            className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-sm rounded-md px-2 py-1 focus:ring-1 focus:ring-cyan-500 outline-none"
                        >
                            <option value="stars">Sort by: Stars</option>
                            <option value="newest">Sort by: Newest</option>
                        </select>
                    </div>
                </div>
            </header>

            <section>
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => <ProjectCardSkeleton key={i} />)}
                    </div>
                ) : (
                    <>
                        {(!loading && (activeTab === "discovery" ? searchRepos : vaultRepos).length === 0) ? (
                            <div className="text-center py-20 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/20">
                                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 mb-4">
                                    <Search className="h-6 w-6 text-zinc-500" />
                                </div>
                                <h3 className="text-zinc-300 font-medium">No projects found</h3>
                                <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">
                                    {activeTab === "discovery"
                                        ? "Try searching for a topic like 'FastAPI' or 'Next.js' to discover new projects."
                                        : "Your vault is empty. Discover and save projects to populate it!"}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {(activeTab === "discovery" ? searchRepos : vaultRepos).map((repo) => (
                                    <ProjectCard
                                        key={repo.id}
                                        repo={repo}
                                        isSelected={selectedIds.has(repo.id)}
                                        onToggleSelect={() => toggleSelection(repo.id)}
                                        isSaved={activeTab === "vault"}
                                        onSave={activeTab === "discovery" ? () => { saveToVault(repo); alert("Saved!"); } : undefined}
                                        onRead={activeTab === "vault" ? () => handleReadProject(repo) : undefined}
                                        onDelete={activeTab === "vault" ? async () => {
                                            await deleteProject(repo.id);
                                            // Optimistic update
                                            setVaultRepos(prev => prev.filter(r => r.id !== repo.id));
                                        } : undefined}
                                    />
                                ))}
                            </div>
                        )}

                        {(activeTab === "vault" && hasMore && vaultRepos.length > 0) && (
                            <div className="mt-10 flex justify-center">
                                <button
                                    onClick={() => {
                                        const newSkip = skip + 12;
                                        setSkip(newSkip);
                                        loadVaultProjects(newSkip, false, query);
                                    }}
                                    className="px-6 py-2 rounded-full border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all text-sm font-medium"
                                >
                                    Load More
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </Layout>
    );
}
