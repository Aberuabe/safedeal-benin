"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Loader2 } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  variant?: "danger" | "success" | "warning";
}

export default function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirmer", 
  cancelText = "Annuler",
  loading,
  variant = "danger"
}: ConfirmModalProps) {
  
  const colors = {
    danger: {
        bg: "bg-red-50",
        text: "text-red-500",
        button: "bg-red-500 hover:bg-red-600 shadow-red-100"
    },
    success: {
        bg: "bg-emerald-50",
        text: "text-emerald-500",
        button: "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
    },
    warning: {
        bg: "bg-amber-50",
        text: "text-amber-500",
        button: "bg-amber-500 hover:bg-amber-600 shadow-amber-100"
    }
  };

  const activeColor = colors[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-[2px]">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-[340px] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100"
          >
            <div className="p-8 text-center">
              <div className={`w-16 h-16 ${activeColor.bg} rounded-3xl flex items-center justify-center mx-auto ${activeColor.text} mb-6`}>
                <AlertTriangle size={32} />
              </div>
              
              <div className="space-y-2 mb-8">
                <h3 className="text-lg font-black text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {message}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={onConfirm}
                  disabled={loading}
                  className={`w-full py-4 rounded-2xl font-black text-white transition-all shadow-lg text-sm disabled:opacity-50 flex items-center justify-center gap-2 ${activeColor.button}`}
                >
                  {loading && <Loader2 size={18} className="animate-spin" />}
                  {confirmText}
                </button>
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="w-full py-4 rounded-2xl font-bold text-slate-400 bg-transparent hover:bg-slate-50 transition-colors text-sm"
                >
                  {cancelText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
