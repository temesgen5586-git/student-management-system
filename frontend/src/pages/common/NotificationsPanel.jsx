import React from 'react';
import { useNotification } from '../../context/NotificationContext';
import PageHeader from '../../components/common/PageHeader';
import { formatDateTime } from '../../utils/helpers';

const NotificationsPanel = () => {
  const { notifications, markAsRead, markAllAsRead, removeNotification } = useNotification();

  const getTypeIcon = (type) => {
    const icons = { info: 'ℹ️', success: '✅', warning: '⚠️', error: '❌' };
    return icons[type] || 'ℹ️';
  };

  return (
    <div>
      <PageHeader title="Notifications" subtitle="All your notifications" icon="🔔" actions={notifications.length > 0 && <button className="btn-secondary" onClick={markAllAsRead}>Mark all read</button>} />
      <div className="card">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <span className="text-4xl mb-3">📭</span>
            <p className="text-lg">No notifications</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div key={notif.id} className={`flex items-start gap-4 p-4 rounded-xl transition-colors ${!notif.read ? 'bg-primary/5 border border-primary/20' : 'hover:bg-secondary/30'}`}>
                <div className="text-2xl flex-shrink-0">{getTypeIcon(notif.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{notif.title}</p>
                  <p className="text-sm text-muted-foreground">{notif.message}</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">{formatDateTime(notif.createdAt)}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!notif.read && <button className="text-xs text-primary hover:underline" onClick={() => markAsRead(notif.id)}>Mark read</button>}
                  <button className="text-muted-foreground hover:text-destructive transition-colors" onClick={() => removeNotification(notif.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPanel;