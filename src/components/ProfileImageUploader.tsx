"use client";

import { useState, useRef } from "react";
import { Camera, Check, Loader2, Trash2 } from "lucide-react";
import { updateProfileImageAction } from "@/app/actions";
import { toast } from "sonner";

export default function ProfileImageUploader({ 
    initialImage, 
    isVerifiedPro 
}: { 
    initialImage: string | null, 
    isVerifiedPro: boolean 
}) {
    const [image, setImage] = useState(initialImage);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            
            const reader = new FileReader();
            reader.onloadstart = () => setLoading(true);
            reader.onloadend = async () => {
                const base64 = reader.result as string;
                try {
                    await updateProfileImageAction(base64);
                    setImage(base64);
                    toast.success("Photo de profil mise à jour");
                } catch (err) {
                    toast.error("Erreur lors de la sauvegarde");
                } finally {
                    setLoading(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = async () => {
        if (!confirm("Voulez-vous vraiment retirer votre photo de profil ?")) return;
        
        setLoading(true);
        try {
            await updateProfileImageAction(null);
            setImage(null);
            toast.success("Photo de profil retirée");
        } catch (err) {
            toast.error("Erreur lors de la suppression");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative group w-32 h-32">
                {/* Avatar Container */}
                <div className={`w-32 h-32 rounded-[2.5rem] overflow-hidden border-4 ${isVerifiedPro ? 'border-indigo-500 shadow-xl shadow-indigo-100' : 'border-white shadow-lg'} bg-slate-100 relative`}>
                    {image ? (
                        <img src={image} alt="Profil" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <Camera size={40} />
                        </div>
                    )}
                    
                    {loading && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                            <Loader2 className="text-white animate-spin" size={24} />
                        </div>
                    )}
                </div>

                {/* Badge Bleu */}
                {isVerifiedPro && (
                    <div className="absolute -right-1 -bottom-1 bg-white p-1 rounded-full shadow-lg border-2 border-white">
                        <div className="bg-indigo-500 text-white p-1 rounded-full">
                            <Check size={14} strokeWidth={4} />
                        </div>
                    </div>
                )}

                {/* Edit Overlay */}
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 rounded-[2.5rem] transition-all opacity-0 group-hover:opacity-100"
                >
                    <div className="bg-white/90 p-2 rounded-full text-slate-900 shadow-sm translate-y-2 group-hover:translate-y-0 transition-transform">
                        <Camera size={18} />
                    </div>
                </button>

                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                />
            </div>

            {/* Remove Button */}
            {image && !loading && (
                <button 
                    onClick={handleRemoveImage}
                    className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors"
                >
                    <Trash2 size={12} />
                    Retirer la photo
                </button>
            )}
        </div>
    );
}
