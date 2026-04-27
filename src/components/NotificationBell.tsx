import { Bell } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Notification, supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { useRealtime } from '../hooks/useRealtime';

export function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);
    setNotifications((data ?? []) as Notification[]);
  }, [user]);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  useRealtime<Notification>({
    table: 'notifications',
    event: 'INSERT',
    filter: user ? `user_id=eq.${user.id}` : undefined,
    enabled: Boolean(user),
    onChange: (payload) => {
      const next = payload.new as Notification;
      setNotifications((items) => [next, ...items].slice(0, 10));
      toast.success(next.message);
    }
  });

  const unread = notifications.filter((notification) => !notification.is_read).length;

  const markRead = async () => {
    if (!user || unread === 0) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
    setNotifications((items) => items.map((item) => ({ ...item, is_read: true })));
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => {
          setOpen((value) => !value);
          void markRead();
        }}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-primary-700 hover:text-primary-700 focus-ring"
      >
        <Bell className="h-5 w-5" />
        {unread ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-700 px-1 text-xs font-bold text-white">
            {unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-3 w-80 overflow-hidden rounded-xl border border-slate-100 bg-white shadow-soft">
          <div className="border-b border-slate-100 px-4 py-3 font-bold text-slate-950">Notifications</div>
          <div className="max-h-80 overflow-auto">
            {notifications.length ? notifications.map((notification) => (
              <div key={notification.id} className="border-b border-slate-50 px-4 py-3 text-sm text-slate-600 last:border-0">
                {notification.message}
                <div className="mt-1 text-xs text-slate-400">{new Date(notification.created_at).toLocaleString()}</div>
              </div>
            )) : (
              <div className="px-4 py-8 text-center text-sm text-slate-500">No notifications yet.</div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
