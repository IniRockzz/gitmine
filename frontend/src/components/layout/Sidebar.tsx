import Link from "next/link";
import { useRouter } from "next/router";
import React from "react";
import { LayoutDashboard, Database, PieChart, Moon } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
    const router = useRouter();

    return (
        <div className="flex min-h-screen bg-zinc-950 text-zinc-100 font-sans">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 h-screen w-64 border-r border-zinc-800 bg-zinc-950/50 backdrop-blur-xl p-4">
                <Link href="/" className="flex items-center gap-2 px-2 py-4 mb-8">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600"></div>
                    <span className="text-xl font-bold tracking-tight">GitMine</span>
                </Link>

                <nav className="space-y-1">
                    <NavItem href="/" icon={<LayoutDashboard size={20} />} label="Explore" isActive={router.pathname === "/"} />
                    <NavItem href="/vault" icon={<Database size={20} />} label="My Vault" isActive={router.pathname === "/vault"} />
                    <NavItem href="/analytics" icon={<PieChart size={20} />} label="Analytics" isActive={router.pathname === "/analytics"} />
                </nav>

                <div className="absolute bottom-4 left-4 right-4">
                    <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-3">
                        <div className="flex items-center justify-between text-xs text-zinc-400">
                            <span>System Status</span>
                            <span className="text-emerald-500">● Healthy</span>
                        </div>
                        <div className="mt-2 text-xs text-zinc-500">
                            Indexed: 12,430
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 flex-1 p-8">
                {children}
            </main>
        </div>
    );
}

function NavItem({ icon, label, href, isActive = false }: { icon: React.ReactNode, label: string, href: string, isActive?: boolean }) {
    return (
        <Link
            href={href}
            className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-zinc-900 text-cyan-400' : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'}`}
        >
            {icon}
            {label}
        </Link>
    )
}
