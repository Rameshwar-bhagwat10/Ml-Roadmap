'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { PopupNotificationModal } from './popup-notification-modal';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface MemberNotificationsListProps {
  initialNotifications: NotificationItem[];
}

export function MemberNotificationsList({ initialNotifications }: MemberNotificationsListProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [activeNotification, setActiveNotification] = useState<NotificationItem | null>(null);

  // Sync state if initialNotifications changes
  useEffect(() => {
    setNotifications(initialNotifications);
  }, [initialNotifications]);

  const handleMarkAsRead = async (id: string, currentReadState: boolean) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'read_single', id }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, is_read: !currentReadState } : n))
        );
        // If the modal is currently open and we are marking it as read, update the modal details too
        if (activeNotification && activeNotification.id === id) {
          setActiveNotification((prev) => prev ? { ...prev, is_read: !currentReadState } : null);
        }
      }
    } catch (err) {
      console.error('Error toggling notification state:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'read_all' }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      }
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.is_read;
    if (filter === 'read') return n.is_read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-6">
      {/* Filtering Header and Quick actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border-0 cursor-pointer ${
              filter === 'all'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 bg-transparent'
            }`}
          >
            All Logs ({notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border-0 cursor-pointer ${
              filter === 'unread'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-500 hover:text-indigo-600 bg-transparent'
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            onClick={() => setFilter('read')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all border-0 cursor-pointer ${
              filter === 'read'
                ? 'bg-white text-emerald-600 shadow-sm'
                : 'text-slate-500 hover:text-emerald-600 bg-transparent'
            }`}
          >
            Read ({notifications.length - unreadCount})
          </button>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-xs font-black text-indigo-600 hover:text-indigo-700 bg-transparent border-0 cursor-pointer flex items-center gap-1.5"
          >
            <span>Mark all as read</span>
            <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[9px] font-bold">
              {unreadCount}
            </span>
          </button>
        )}
      </div>

      {/* Main List Layout */}
      <div className="space-y-3">
        {filteredNotifications.map((item) => (
          <Card
            key={item.id}
            glass
            onClick={() => setActiveNotification(item)}
            className={`p-4 md:p-5 transition-all border hover:shadow-md cursor-pointer ${
              item.is_read
                ? 'bg-white border-slate-100 hover:bg-slate-50'
                : 'bg-indigo-50/10 border-indigo-100 hover:bg-indigo-50/20'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-black text-slate-800 leading-tight">
                    {item.title}
                  </h3>
                  {!item.is_read && (
                    <span className="text-[8px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">
                      New
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 max-w-2xl mt-1 leading-relaxed">
                  {item.message}
                </p>
                <span className="text-[9px] text-slate-400 font-semibold block mt-2">
                  Received at: {new Date(item.created_at).toLocaleString()}
                </span>
              </div>

              {/* Action Circle */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleMarkAsRead(item.id, item.is_read);
                }}
                className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer bg-transparent ${
                  item.is_read
                    ? 'border-emerald-200 hover:bg-emerald-50 text-emerald-600'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-400'
                }`}
                title={item.is_read ? 'Mark as unread' : 'Mark as read'}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </button>
            </div>
          </Card>
        ))}

        {filteredNotifications.length === 0 && (
          <div className="text-center py-20 bg-white border border-slate-200/80 rounded-2xl">
            <span className="text-4xl">📬</span>
            <h3 className="text-sm font-bold text-slate-700 mt-4">All quiet here</h3>
            <p className="text-xs text-slate-400 mt-1">
              {filter === 'unread'
                ? 'You have read all announcements!'
                : 'No notifications matching this filter.'}
            </p>
          </div>
        )}
      </div>

      {/* Modal Popup Viewer */}
      <PopupNotificationModal
        notification={activeNotification}
        onClose={() => setActiveNotification(null)}
        onToggleRead={handleMarkAsRead}
      />
    </div>
  );
}
