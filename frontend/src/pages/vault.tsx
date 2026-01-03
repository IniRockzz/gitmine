import Layout from "@/components/layout/Sidebar";
import { Database } from "lucide-react";

export default function Vault() {
    return (
        <Layout>
            <header className="flex flex-col gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-zinc-100">My Vault</h1>
                    <p className="text-zinc-400 mt-1">Manage your curated collection of projects.</p>
                </div>
            </header>

            <div className="text-center py-20 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/20">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 mb-4">
                    <Database className="h-6 w-6 text-zinc-500" />
                </div>
                <h3 className="text-zinc-300 font-medium">Your vault is empty</h3>
                <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">
                    Star or save projects from the "Explore" tab to see them here.
                </p>
            </div>
        </Layout>
    );
}
