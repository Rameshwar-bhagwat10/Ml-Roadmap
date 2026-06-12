'use client';

import React from 'react';
import { Card } from '@/components/ui/card';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface PopupNotificationModalProps {
  notification: NotificationItem | null;
  onClose: () => void;
  onToggleRead: (id: string, currentReadState: boolean) => void;
}

export function PopupNotificationModal({
  notification,
  onClose,
  onToggleRead,
}: PopupNotificationModalProps) {
  if (!notification) return null;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
      {/* Glass backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300"
      />
      
      {/* Modal Dialog */}
      <Card 
        glass
        className="relative w-full max-w-md p-6 overflow-hidden shadow-2xl animate-scale-up flex flex-col gap-4 border border-slate-200/80 bg-white/95"
      >
        {/* Header decoration color bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500" />
        
        {/* Header */}
        <div className="flex justify-between items-start pt-2">
          <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
            notification.is_read 
              ? 'bg-slate-100 text-slate-500 border border-slate-200' 
              : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
          }`}>
            {notification.is_read ? '✓ Read' : '● Unread Announcement'}
          </span>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors border-0 bg-transparent cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="space-y-2.5">
          <h3 className="text-lg font-black text-slate-800 tracking-tight leading-snug">
            {notification.title}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100 select-text font-medium whitespace-pre-wrap">
            {notification.message}
          </p>
        </div>

        {/* Footer info & action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100 mt-2">
          <div className="leading-none">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Sent from admin at</span>
            <span className="text-[10px] font-extrabold text-slate-500 block mt-1">
              {new Date(notification.created_at).toLocaleString()}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                onToggleRead(notification.id, notification.is_read);
                onClose();
              }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
                notification.is_read
                  ? 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 shadow-sm'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white border-transparent shadow-md hover:shadow-indigo-500/25'
              }`}
            >
              {notification.is_read ? 'Mark as Unread' : 'Mark as Read'}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
