'use client';

import React, { useState } from 'react';
import { BarChart3, CircleDot } from 'lucide-react';

export interface ChartDataItem {
  label: string;
  value: number;
  color?: string;
  sublabel?: string;
  grade?: string;
  max?: number;
}

export interface InteractiveChartProps {
  title: string;
  subtitle?: string;
  data: ChartDataItem[];
  unit?: string;
  defaultType?: 'bar' | 'pie' | 'donut';
  badge?: string;
}

const PALETTE = [
  '#A65D3C',
  '#C49A45',
  '#5E7A5E',
  '#4E7A5A',
  '#8C3A3A',
  '#7A5C22',
  '#947844',
  '#5C7080',
];

export const InteractiveChart: React.FC<InteractiveChartProps> = ({
  title,
  subtitle,
  data,
  unit = '%',
  defaultType = 'bar',
  badge,
}) => {
  const [chartType, setChartType] = useState<'bar' | 'donut'>(
    defaultType === 'pie' ? 'bar' : (defaultType as 'bar' | 'donut')
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const totalValue = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const avgValue = Math.round(totalValue / (data.length || 1));

  let cumulativeAngle = -Math.PI / 2;
  const slices = data.map((item, idx) => {
    const fraction = item.value / totalValue;
    const startAngle = cumulativeAngle;
    const angleSpan = fraction * 2 * Math.PI;
    const endAngle = startAngle + angleSpan;
    cumulativeAngle = endAngle;
    return {
      ...item,
      color: item.color || PALETTE[idx % PALETTE.length],
      fraction,
      percentage: Math.round(fraction * 100),
      startAngle,
      endAngle,
    };
  });

  const polar = (cx: number, cy: number, r: number, a: number) => ({
    x: cx + r * Math.cos(a),
    y: cy + r * Math.sin(a),
  });

  const donutPath = (cx: number, cy: number, ro: number, ri: number, sa: number, ea: number) => {
    const span = ea - sa;
    const laf = span > Math.PI ? 1 : 0;
    const p1 = polar(cx, cy, ro, sa);
    const p2 = polar(cx, cy, ro, ea);
    const p3 = polar(cx, cy, ri, ea);
    const p4 = polar(cx, cy, ri, sa);
    return `M ${p1.x} ${p1.y} A ${ro} ${ro} 0 ${laf} 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${ri} ${ri} 0 ${laf} 0 ${p4.x} ${p4.y} Z`;
  };

  const BAR_SVG_W = 600;
  const BAR_SVG_H = 220;
  const PAD_LEFT = 40;
  const PAD_RIGHT = 16;
  const PAD_TOP = 28;
  const PAD_BOTTOM = 48;
  const chartW = BAR_SVG_W - PAD_LEFT - PAD_RIGHT;
  const chartH = BAR_SVG_H - PAD_TOP - PAD_BOTTOM;
  const barGroupW = chartW / Math.max(data.length, 1);
  const barMaxW = Math.min(barGroupW * 0.55, 52);
  const gridLines = [0, 25, 50, 75, 100];

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-[#FAF7F2] dark:bg-[#241C18] border border-[#E8DFD3] dark:border-[#382D26] shadow-sm space-y-5 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-base sm:text-lg font-black text-[#2B201A] dark:text-[#FAF7F2]">{title}</h3>
            {badge && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F2E8DF] dark:bg-[#3D3128] text-[#A65D3C] dark:text-[#E8A585] border border-[#E0D0C2] dark:border-[#523F34]">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-[#786C64] dark:text-[#A89B91] mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center self-start sm:self-center bg-[#F2E8DF] dark:bg-[#2C221D] p-1 rounded-2xl border border-[#E8DFD3] dark:border-[#382D26] shadow-inner gap-0.5">
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              chartType === 'bar'
                ? 'bg-[#FAF7F2] dark:bg-[#241C18] text-[#A65D3C] dark:text-[#E8A585] shadow-sm'
                : 'text-[#786C64] dark:text-[#A89B91] hover:text-[#2B201A] dark:hover:text-[#FAF7F2]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Bar</span>
          </button>
          <button
            type="button"
            onClick={() => setChartType('donut')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              chartType === 'donut'
                ? 'bg-[#FAF7F2] dark:bg-[#241C18] text-[#A65D3C] dark:text-[#E8A585] shadow-sm'
                : 'text-[#786C64] dark:text-[#A89B91] hover:text-[#2B201A] dark:hover:text-[#FAF7F2]'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>Donut</span>
          </button>
        </div>
      </div>

      {chartType === 'bar' && (
        <div className="animate-in fade-in duration-300">
          <svg
            viewBox={`0 0 ${BAR_SVG_W} ${BAR_SVG_H}`}
            className="w-full"
            style={{ height: `${BAR_SVG_H}px`, maxHeight: 260, overflow: 'visible' }}
          >
            {gridLines.map(gl => {
              const y = PAD_TOP + chartH - (gl / 100) * chartH;
              return (
                <g key={gl}>
                  <line
                    x1={PAD_LEFT} y1={y} x2={PAD_LEFT + chartW} y2={y}
                    stroke="#E8DFD3"
                    strokeWidth={gl === 0 ? 1.5 : 0.8}
                    strokeDasharray={gl === 0 ? undefined : '4 3'}
                  />
                  <text x={PAD_LEFT - 6} y={y + 4} textAnchor="end" fontSize={10} fill="#A89B91">
                    {gl}{unit === '%' ? '%' : ''}
                  </text>
                </g>
              );
            })}
            {data.map((item, idx) => {
              const color = item.color || PALETTE[idx % PALETTE.length];
              const barH = Math.max(4, (item.value / maxVal) * chartH);
              const cx = PAD_LEFT + barGroupW * idx + barGroupW / 2;
              const bx = cx - barMaxW / 2;
              const by = PAD_TOP + chartH - barH;
              const isHovered = hoveredIndex === idx;
              const r = 6;
              const barPath = `M ${bx + r} ${by} L ${bx + barMaxW - r} ${by} Q ${bx + barMaxW} ${by} ${bx + barMaxW} ${by + r} L ${bx + barMaxW} ${by + barH} L ${bx} ${by + barH} L ${bx} ${by + r} Q ${bx} ${by} ${bx + r} ${by} Z`;
              return (
                <g
                  key={item.label + idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={cx - barGroupW * 0.42} y={PAD_TOP}
                    width={barGroupW * 0.84} height={chartH}
                    fill={isHovered ? color + '18' : 'transparent'} rx={8}
                  />
                  <path
                    d={barPath} fill={color} opacity={isHovered ? 1 : 0.82}
                    style={{ filter: isHovered ? `drop-shadow(0 4px 8px ${color}55)` : 'none' }}
                  />
                  <text
                    x={cx} y={by - 6} textAnchor="middle"
                    fontSize={isHovered ? 12 : 11} fontWeight="700"
                    fill={isHovered ? color : '#786C64'}
                  >
                    {item.value}{unit}
                  </text>
                  <text
                    x={cx} y={PAD_TOP + chartH + 18} textAnchor="middle"
                    fontSize={10} fontWeight={isHovered ? '700' : '600'}
                    fill={isHovered ? '#A65D3C' : '#786C64'}
                  >
                    {item.label.length > 10 ? item.label.slice(0, 9) + '...' : item.label}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap gap-2 mt-3 pt-4 border-t border-[#E8DFD3] dark:border-[#382D26]">
            {data.map((item, idx) => {
              const color = item.color || PALETTE[idx % PALETTE.length];
              const isHovered = hoveredIndex === idx;
              return (
                <div
                  key={item.label + idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    isHovered
                      ? 'bg-[#F2E8DF] dark:bg-[#2C221D] border-[#A65D3C]/50 shadow-sm'
                      : 'bg-[#F5EFE6]/60 dark:bg-[#1F1812]/60 border-[#E8DFD3] dark:border-[#382D26]'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-[#2B201A] dark:text-[#FAF7F2]">{item.label}</span>
                  <span className="font-black font-mono text-[#A65D3C]">{item.value}{unit}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {chartType === 'donut' && (
        <div className="flex flex-col md:flex-row items-center justify-around gap-8 py-2 animate-in fade-in duration-300">
          <div className="relative w-52 h-52 sm:w-60 sm:h-60 shrink-0 flex items-center justify-center">
            <svg viewBox="-120 -120 240 240" className="w-full h-full drop-shadow-md">
              {slices.map((slice, idx) => {
                const path = donutPath(0, 0, 105, 65, slice.startAngle, slice.endAngle);
                const isHovered = hoveredIndex === idx;
                return (
                  <path
                    key={slice.label + idx}
                    d={path}
                    fill={slice.color}
                    stroke="#FAF7F2"
                    strokeWidth={isHovered ? 3 : 1.5}
                    style={{
                      transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                      transformOrigin: '0 0',
                      filter: isHovered ? `drop-shadow(0 4px 10px ${slice.color}66)` : 'none',
                      transition: 'all 0.3s',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-2xl sm:text-3xl font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono leading-none">
                {hoveredIndex !== null ? `${slices[hoveredIndex].value}${unit}` : `${avgValue}${unit}`}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#786C64] dark:text-[#A89B91] mt-1 max-w-[80px] truncate">
                {hoveredIndex !== null ? slices[hoveredIndex].label : 'Average'}
              </span>
            </div>
          </div>
          <div className="w-full max-w-sm space-y-2">
            {slices.map((slice, idx) => {
              const isHovered = hoveredIndex === idx;
              return (
                <div
                  key={slice.label + idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className={`p-3 rounded-2xl flex items-center justify-between gap-3 transition-all border cursor-pointer ${
                    isHovered
                      ? 'bg-[#F2E8DF] dark:bg-[#2C221D] border-[#A65D3C] shadow-sm'
                      : 'bg-[#F5EFE6]/60 dark:bg-[#1F1812]/60 border-[#E8DFD3] dark:border-[#382D26]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                    <p className="text-xs font-bold text-[#2B201A] dark:text-[#FAF7F2] truncate">{slice.label}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-black text-[#2B201A] dark:text-[#FAF7F2] font-mono">{slice.value}{unit}</p>
                    <p className="text-[10px] font-bold text-[#A65D3C]">{slice.percentage}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
