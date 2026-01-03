import Layout from "@/components/layout/Sidebar";
import { PieChart, TrendingUp, GitFork, Star, Database, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { getAnalytics } from "@/lib/api";

export default function Analytics() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getAnalytics().then(data => {
            setStats(data);
            setLoading(false);
        }).catch(err => setLoading(false));
    }, []);

    if (loading) {
        return (
            <Layout>
                <div className="flex h-[50vh] items-center justify-center">
                    <Loader2 className="animate-spin text-zinc-500" size={32} />
                </div>
            </Layout>
        )
    }

    return (
        <Layout>
            <header className="flex flex-col gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-zinc-100">Analytics</h1>
                    <p className="text-zinc-400 mt-1">Insights into your collected intelligence.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard icon={<Database />} label="Total Repos" value={stats?.total_repos || 0} trend="Saved in Vault" />
                <StatCard icon={<TrendingUp />} label="Top Language" value={stats?.top_languages?.[0]?.name || "N/A"} trend={stats?.top_languages?.[0] ? `${stats.top_languages[0].count} projects` : ""} />
                <StatCard icon={<Star />} label="Avg Stars" value={(stats?.avg_stars || 0).toLocaleString()} trend="High Quality" />
                <StatCard icon={<PieChart />} label="Variety" value={stats?.top_languages?.length || 0} trend="Languages tracked" />
            </div>

            {/* Language Breakdown */}
            <div className="border border-zinc-800 rounded-xl bg-zinc-900/40 p-6">
                <h3 className="text-lg font-bold text-zinc-100 mb-6">Language Distribution</h3>
                <div className="space-y-4">
                    {stats?.top_languages?.map((lang: any) => (
                        <div key={lang.name} className="flex items-center gap-4">
                            <span className="w-24 text-sm text-zinc-400">{lang.name}</span>
                            <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-cyan-500/80 rounded-full"
                                    style={{ width: `${(lang.count / stats.total_repos) * 100}%` }}
                                />
                            </div>
                            <span className="text-sm font-medium text-zinc-200">{lang.count}</span>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
}

function StatCard({ icon, label, value, trend }: any) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-4">
                <span className="text-sm font-medium text-zinc-400">{label}</span>
                <span className="text-zinc-500">{icon}</span>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold text-zinc-100">{value}</div>
                <p className="text-xs text-zinc-500 mt-1">{trend}</p>
            </CardContent>
        </Card>
    )
}
