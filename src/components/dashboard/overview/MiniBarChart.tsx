'use client';

import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { EmptyState } from '@/components/dashboard/EmptyState';
import type { DailyQuotationPoint } from '@/lib/data/overview';

export interface MiniBarChartProps {
  data: DailyQuotationPoint[];
}

export function MiniBarChart({ data }: MiniBarChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const totalInquiries = data.reduce((sum, d) => sum + d.count, 0);
  const maxCount = data.reduce((max, d) => (d.count > max ? d.count : max), 0);

  if (totalInquiries === 0 || maxCount === 0) {
    return (
      <div className="rounded-2xl border border-console-border bg-console-card/85 p-6 flex flex-col gap-4 h-full">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Inquiries, last 30 days
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Daily quotation volume (Asia/Dhaka time)
          </p>
        </div>

        <EmptyState
          title="No inquiries in the last 30 days"
          description="Daily request counts will appear here automatically as visitors submit your contact form."
          icon={BarChart3}
          className="flex-1 py-10 bg-console-surface/50"
        />
      </div>
    );
  }

  const activePoint = activeIndex !== null ? data[activeIndex] : null;
  const chartHeight = 160;
  const topPad = 14;
  const bottomPad = 26;
  const leftAxisWidth = 32;
  const barSlotWidth = 20;
  const barWidth = 12;
  const svgWidth = leftAxisWidth + data.length * barSlotWidth + 8;
  const svgHeight = topPad + chartHeight + bottomPad;
  const midTick = maxCount >= 2 ? Math.round(maxCount / 2) : null;

  return (
    <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 flex flex-col justify-between gap-4 h-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Inquiries, last 30 days
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {totalInquiries} total {totalInquiries === 1 ? 'request' : 'requests'} • Asia/Dhaka
          </p>
        </div>

        {/* Live Hover / Keyboard Tooltip Pill */}
        <div
          aria-live="polite"
          className="h-8 px-3 rounded-xl border border-console-border bg-console-surface inline-flex items-center gap-2 text-xs"
        >
          {activePoint ? (
            <>
              <span className="text-slate-400">{activePoint.label}:</span>
              <span className="font-bold text-blue-300 tabular-nums">
                {activePoint.count}{' '}
                {activePoint.count === 1 ? 'inquiry' : 'inquiries'}
              </span>
            </>
          ) : (
            <span className="text-slate-500">
              Hover or tab a bar for details
            </span>
          )}
        </div>
      </div>

      {/* Scroll-safe SVG Container */}
      <div className="w-full overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          role="img"
          aria-label={`Bar chart of quotation inquiries over the last 30 days. Total: ${totalInquiries}, daily maximum: ${maxCount}.`}
          className="w-full min-w-[540px] h-52 select-none overflow-visible"
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id="zvBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="zvBarActiveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>

          {/* Y-Axis Max Gridline & Label */}
          <line
            x1={leftAxisWidth}
            y1={topPad}
            x2={svgWidth - 4}
            y2={topPad}
            stroke="rgba(148, 163, 184, 0.14)"
            strokeDasharray="3 3"
          />
          <text
            x={leftAxisWidth - 6}
            y={topPad + 4}
            textAnchor="end"
            className="fill-slate-400 text-[10px] font-mono"
          >
            {maxCount}
          </text>

          {/* Optional Midpoint Gridline */}
          {midTick !== null && midTick > 0 && midTick < maxCount && (
            <>
              <line
                x1={leftAxisWidth}
                y1={topPad + chartHeight * (1 - midTick / maxCount)}
                x2={svgWidth - 4}
                y2={topPad + chartHeight * (1 - midTick / maxCount)}
                stroke="rgba(148, 163, 184, 0.09)"
                strokeDasharray="3 3"
              />
              <text
                x={leftAxisWidth - 6}
                y={topPad + chartHeight * (1 - midTick / maxCount) + 3}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono"
              >
                {midTick}
              </text>
            </>
          )}

          {/* Baseline */}
          <line
            x1={leftAxisWidth}
            y1={topPad + chartHeight}
            x2={svgWidth - 4}
            y2={topPad + chartHeight}
            stroke="rgba(148, 163, 184, 0.22)"
          />
          <text
            x={leftAxisWidth - 6}
            y={topPad + chartHeight + 3}
            textAnchor="end"
            className="fill-slate-500 text-[10px] font-mono"
          >
            0
          </text>

          {/* 30 Daily Bars */}
          {data.map((point, idx) => {
            const x =
              leftAxisWidth + idx * barSlotWidth + (barSlotWidth - barWidth) / 2;
            const rawHeight = (point.count / maxCount) * chartHeight;
            const barHeight = point.count > 0 ? Math.max(rawHeight, 4) : 2;
            const y = topPad + chartHeight - barHeight;
            const isActive = activeIndex === idx;
            const showDateTick = idx === 0 || idx === 14 || idx === 29;

            return (
              <g
                key={point.date}
                tabIndex={0}
                role="listitem"
                aria-label={`${point.label} (${point.date}): ${point.count} ${
                  point.count === 1 ? 'inquiry' : 'inquiries'
                }`}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                className="cursor-pointer focus:outline-none"
              >
                {/* Invisible full-height hit target for easy hover/tap */}
                <rect
                  x={leftAxisWidth + idx * barSlotWidth}
                  y={topPad}
                  width={barSlotWidth}
                  height={chartHeight}
                  fill="transparent"
                />

                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={3}
                  fill={
                    point.count === 0
                      ? 'rgba(148, 163, 184, 0.16)'
                      : isActive
                        ? 'url(#zvBarActiveGradient)'
                        : 'url(#zvBarGradient)'
                  }
                />

                {showDateTick && (
                  <text
                    x={x + barWidth / 2}
                    y={topPad + chartHeight + 16}
                    textAnchor={
                      idx === 0 ? 'start' : idx === 29 ? 'end' : 'middle'
                    }
                    className="fill-slate-400 text-[10px]"
                  >
                    {point.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Visually Hidden Data Table for Screen Readers */}
      <table className="sr-only">
        <caption>Daily quotation inquiries over the last 30 days</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Inquiries</th>
          </tr>
        </thead>
        <tbody>
          {data.map((point) => (
            <tr key={point.date}>
              <td>{point.date}</td>
              <td>{point.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

