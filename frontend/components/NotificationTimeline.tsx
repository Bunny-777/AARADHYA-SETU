import { MessageCircle } from 'lucide-react';
import { NotificationItem } from '@/lib/api';
import { formatRelativeTime } from '@/lib/constants';

interface NotificationTimelineProps {
  notifications: NotificationItem[];
}

export function NotificationTimeline({ notifications }: NotificationTimelineProps) {
  return (
    <section className="bg-pure-white border border-card-border rounded-lg p-4 md:p-gutter-lg shadow-[0_1px_3px_rgba(42,47,54,0.04)] md:shadow-[0_1px_3px_rgba(42,47,54,0.04),0_4px_12px_rgba(232,104,26,0.03)]">
      <div className="flex items-center justify-between mb-3 md:mb-5">
        <h2 className="font-title text-title-md md:text-title-lg text-charcoal">
          Notification history
        </h2>
        <span className="font-label text-label-sm md:text-label-md text-secondary-text tabular-nums">
          {notifications.length} sent
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="py-8 text-center">
          <p className="font-body text-body-md text-secondary-text">
            No notifications have been sent for this booking yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 md:gap-5">
          {notifications.map((item) => (
            <div key={item._id} className="flex items-start gap-3 md:gap-3.5">
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-whatsapp-tint border border-whatsapp-border text-whatsapp-green flex items-center justify-center shrink-0 mt-0.5">
                <MessageCircle
                  className="w-3.5 h-3.5 md:w-4 md:h-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="bg-cream/80 border border-card-border rounded-lg p-3 md:p-3.5">
                  <p className="font-body text-body-sm md:text-body-md text-charcoal">
                    {item.message}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-1 md:mt-1.5 px-0.5 md:px-1">
                  <span className="font-label text-label-sm md:text-label-md text-whatsapp-green">
                    Sent via WhatsApp (mock)
                  </span>
                  <span className="font-body text-label-sm md:text-body-sm text-secondary-text tabular-nums">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
