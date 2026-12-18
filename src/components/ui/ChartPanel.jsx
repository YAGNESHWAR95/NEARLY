import React from 'react';

/**
 * Accessible engagement chart with distinct colors, shapes/patterns, and tabular data labels.
 * Distinguishes video views, navigation intent, and verified redemptions transparently.
 */
export const ChartPanel = ({ title, subtitle, data }) => {
  const maxViews = Math.max(10, ...data.map((d) => d.videoViews));

  return (
    <section className="surface-card p-5" aria-label={title}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-ink">{title}</h2>
          <p className="text-xs text-ink-muted">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[var(--nearly-midnight)] dark:bg-[#93C0FD] inline-block" />
            <span>Video views</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-sm inline-block border border-[var(--nearly-midnight)]"
              style={{
                background:
                  'repeating-linear-gradient(45deg, var(--nearly-coral), var(--nearly-coral) 2px, transparent 2px, transparent 4px)',
              }}
            />
            <span>Navigation intent</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[var(--nearly-teal)] inline-block" />
            <span>Verified redemptions</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4 border-b border-border">
        {data.map((point) => {
          const viewHeight = Math.max(8, Math.round((point.videoViews / maxViews) * 100));
          const navHeight = Math.max(
            6,
            Math.round(((point.navigationIntents * 4) / maxViews) * 100),
          );
          const redeemHeight = Math.max(
            6,
            Math.round(((point.verifiedRedemptions * 6) / maxViews) * 100),
          );
          const shortDate = point.date.slice(5);

          return (
            <div key={point.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <div className="flex items-end gap-1 w-full justify-center h-full">
                <div
                  title={`${shortDate}: ${point.videoViews} views`}
                  style={{ height: `${Math.min(100, viewHeight)}%` }}
                  className="w-2.5 sm:w-3.5 rounded-t bg-[var(--nearly-midnight)] dark:bg-[#93C0FD]"
                />
                <div
                  title={`${shortDate}: ${point.navigationIntents} navigation intents`}
                  style={{
                    height: `${Math.min(100, navHeight)}%`,
                    background:
                      'repeating-linear-gradient(45deg, var(--nearly-coral), var(--nearly-coral) 2px, var(--nearly-ivory) 2px, var(--nearly-ivory) 4px)',
                  }}
                  className="w-2.5 sm:w-3.5 rounded-t border border-[var(--nearly-coral)]"
                />
                <div
                  title={`${shortDate}: ${point.verifiedRedemptions} redemptions`}
                  style={{ height: `${Math.min(100, redeemHeight)}%` }}
                  className="w-2.5 sm:w-3.5 rounded-t bg-[var(--nearly-teal)]"
                />
              </div>
              <span className="text-[11px] text-ink-muted tabular-nums">{shortDate}</span>
            </div>
          );
        })}
      </div>

      {/* Accessible screen-reader & tabular summary */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="text-ink-muted border-b border-border">
              <th className="py-1.5 font-medium">Date</th>
              <th className="py-1.5 font-medium text-right">Views</th>
              <th className="py-1.5 font-medium text-right">Nav intent</th>
              <th className="py-1.5 font-medium text-right">Redemptions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums">
            {data.slice(-4).map((point) => (
              <tr key={point.date}>
                <td className="py-1.5 text-ink">{point.date}</td>
                <td className="py-1.5 text-right text-ink">{point.videoViews}</td>
                <td className="py-1.5 text-right text-ink">{point.navigationIntents}</td>
                <td className="py-1.5 text-right font-semibold text-[var(--color-teal-ink)]">
                  {point.verifiedRedemptions}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
