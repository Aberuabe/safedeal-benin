"use client";

import { useState, useEffect } from "react";
import { Send, User, ShieldCheck, Loader2 } from "lucide-react";
import { sendDisputeMessageAction, markMessagesAsReadAction } from "@/app/actions";
import { toast } from "sonner";

type Message = {
    id: string;
    message: string;
    role: string;
    senderEmail: string | null;
    createdAt: Date | null;
};

export default function DisputeChat({ 
    escrowId, 
    initialMessages, 
    currentRole, 
    currentUserEmail 
}: { 
    escrowId: string, 
    initialMessages: Message[], 
    currentRole: "BUYER" | "SELLER" | "ADMIN",
    currentUserEmail?: string | null
}) {
    const [messages, setMessages] = useState(initialMessages);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Marquer les messages comme lus quand on ouvre le chat
        markMessagesAsReadAction(escrowId, currentRole);
    }, [escrowId, currentRole]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setLoading(true);
        try {
            const result = await sendDisputeMessageAction(
                escrowId, 
                newMessage, 
                currentRole, 
                currentUserEmail || undefined
            );
            
            if (result.success) {
                // Optimistic update (simple)
                const msg: Message = {
                    id: Math.random().toString(),
                    message: newMessage,
                    role: currentRole,
                    senderEmail: currentUserEmail || "Vous",
                    createdAt: new Date()
                };
                setMessages([...messages, msg]);
                setNewMessage("");
            }
        } catch (error: any) {
            toast.error(error.message || "Erreur lors de l'envoi");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[500px]">
            <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <ShieldCheck size={16} className="text-indigo-600" />
                    Centre de Résolution
                </h3>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Discussion Officielle</span>
            </div>

            <div className="flex-grow overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center py-10 space-y-2">
                        <p className="text-xs text-slate-400">Aucun message pour le moment.</p>
                        <p className="text-[10px] text-slate-300 uppercase font-bold">L'administrateur peut lire vos échanges</p>
                    </div>
                )}
                
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.role === currentRole ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                            msg.role === "ADMIN" 
                                ? 'bg-red-50 text-red-900 border border-red-100' 
                                : msg.role === currentRole 
                                    ? 'bg-indigo-600 text-white' 
                                    : 'bg-slate-100 text-slate-800'
                        }`}>
                            <div className="flex items-center gap-1 mb-1 opacity-70 text-[10px] font-bold uppercase">
                                {msg.role === "ADMIN" ? "Support Safe-Deal" : msg.role === "SELLER" ? "Vendeur" : "Acheteur"}
                                {msg.createdAt && ` • ${new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                            </div>
                            <p className="leading-relaxed">{msg.message}</p>
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-50 bg-slate-50/30 flex gap-2">
                <input 
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Écrivez un message ou répondez au litige..."
                    className="flex-grow bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button 
                    disabled={loading || !newMessage.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-xl disabled:opacity-50 transition-all shadow-lg shadow-indigo-100"
                >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                </button>
            </form>
        </div>
    );
}
