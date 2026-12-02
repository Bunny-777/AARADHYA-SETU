import { describe, expect, it } from 'vitest';
import {
  NOTIFICATION_TEMPLATES,
  renderStatusNotification,
  renderTemplate,
} from '../services/templates';

describe('template engine', () => {
  it('fills all placeholders across all 4 status templates without outputting undefined', () => {
    const data = {
      devoteeName: '  Rahul Sharma  ',
      pujaName: 'Satyanarayan Puja',
      bookingId: 'AS-1001',
      videoLink: 'https://cdn.pujaflow.in/videos/as-1001.mp4',
    };

    for (const status of Object.keys(NOTIFICATION_TEMPLATES) as Array<
      keyof typeof NOTIFICATION_TEMPLATES
    >) {
      const rendered = renderStatusNotification(status, data);
      expect(rendered).not.toContain('undefined');
      expect(rendered).not.toContain('{{');
      expect(rendered).toContain('Rahul Sharma');
      expect(rendered).toContain('AS-1001');
    }

    const videoMsg = renderStatusNotification('video_available', data);
    expect(videoMsg).toContain('https://cdn.pujaflow.in/videos/as-1001.mp4');
  });

  it('throws a clear error when a required placeholder is missing or empty', () => {
    expect(() =>
      renderTemplate('Namaste {{devoteeName}}, {{unknownField}}', {
        devoteeName: 'Priya Nair',
      })
    ).toThrow(/unknownField/);

    expect(() =>
      renderStatusNotification('video_available', {
        devoteeName: 'Priya Nair',
        pujaName: 'Rudrabhishek',
        bookingId: 'AS-1002',
      })
    ).toThrow(/videoLink/);
  });
});
