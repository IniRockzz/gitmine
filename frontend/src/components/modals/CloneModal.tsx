import React, { useState } from 'react';

interface CloneModalProps {
    isOpen: boolean;
    onClose: () => void;
    onClone: (path: string) => void;
    projectName: string;
}

export const CloneModal: React.FC<CloneModalProps> = ({ isOpen, onClose, onClone, projectName }) => {
    const [path, setPath] = useState("D:/Redrover/Projects/GitMine/downloads");

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-[#1e1e2e] border border-white/10 rounded-xl p-6 w-[400px] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent mb-2">
                    Clone Project
                </h2>
                <p className="text-white/60 text-sm mb-4">
                    Clone <span className="text-white font-medium">{projectName}</span> to your local machine.
                </p>

                <div className="space-y-2 mb-6">
                    <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                        Destination Path
                    </label>
                    <input
                        type="text"
                        value={path}
                        onChange={(e) => setPath(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                        placeholder="e.g. C:/Users/Me/Projects"
                    />
                    <p className="text-xs text-white/30">
                        Folder will be created if it doesn't exist.
                    </p>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onClone(path)}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90 shadow-lg shadow-purple-900/20 active:scale-95 transition-all"
                    >
                        Clone Here
                    </button>
                </div>
            </div>
        </div>
    );
};
