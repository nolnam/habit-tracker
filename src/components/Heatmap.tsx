import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, getMonthName, parseDate, formatDateKorean } from '../utils/date';

const CELL_SIZE = 13;
const CELL_GAP = 3;
const DAY_LABELS = ['', '월', '', '수', '', '금', ''];

function getColor(ratio: number, customColor?: string): string {
  if (ratio === 0) return 'var(--heatmap-empty)';
  if (customColor) {
    const opacity = ratio <= 0.25 ? 0.3 : ratio <= 0.5 ? 0.5 : ratio <= 0.75 ? 0.7 : 1;
    return customColor + Math.round(opacity * 255).toString(16).padStart(2, '0');
  }
  if (ratio <= 0.25) return 'var(--heatmap-l1)';
  if (ratio <= 0.5) return 'var(--heatmap-l2)';
  if (ratio <= 0.75) return 'var(--heatmap-l3)';
  return 'var(--heatmap-l4)';
}

export default function Heatmap() {
  const { data } = useApp();
  const [selectedHabit, setSelectedHabit] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);

  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date();
    const endDate = new Date(today);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 364);

    // Align to start of week (Monday)
    const startDay = startDate.getDay();
    const mondayOffset = startDay === 0 ? -6 : 1 - startDay;
    startDate.setDate(startDate.getDate() + mondayOffset);

    const weeks: { date: Date; dateStr: string }[][] = [];
    const current = new Date(startDate);
    let currentWeek: { date: Date; dateStr: string }[] = [];

    while (current <= endDate || currentWeek.length > 0) {
      const dow = current.getDay();
      const adjustedDow = dow === 0 ? 6 : dow - 1; // Mon=0, Sun=6

      if (adjustedDow === 0 && currentWeek.length > 0) {
        weeks.push(currentWeek);
        currentWeek = [];
      }

      if (current <= endDate) {
        currentWeek.push({ date: new Date(current), dateStr: formatDate(current) });
      }

      current.setDate(current.getDate() + 1);

      if (current > endDate && currentWeek.length > 0) {
        weeks.push(currentWeek);
        break;
      }
    }

    // Month labels
    const monthLabels: { text: string; col: number }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, colIdx) => {
      const firstDay = week[0];
      if (firstDay) {
        const month = firstDay.date.getMonth();
        if (month !== lastMonth) {
          monthLabels.push({ text: getMonthName(month), col: colIdx });
          lastMonth = month;
        }
      }
    });

    return { weeks, monthLabels };
  }, []);

  const habitColor = selectedHabit ? data.habits.find(h => h.id === selectedHabit)?.color : undefined;
  const activeHabits = selectedHabit
    ? data.habits.filter(h => h.id === selectedHabit)
    : data.habits;

  const svgWidth = weeks.length * (CELL_SIZE + CELL_GAP) + 40;
  const svgHeight = 7 * (CELL_SIZE + CELL_GAP) + 30;

  return (
    <div className="animate-fade-in">
      <h1 className="text-xl font-bold mb-4" style={{ color: 'var(--text)' }}>히트맵</h1>

      {/* Habit tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setSelectedHabit(null)}
          className="px-3 py-1.5 rounded-full text-xs cursor-pointer border transition-colors"
          style={{
            background: selectedHabit === null ? '#22c55e20' : 'transparent',
            borderColor: selectedHabit === null ? '#22c55e' : 'var(--border)',
            color: 'var(--text)',
          }}>
          전체
        </button>
        {data.habits.map(h => (
          <button key={h.id} onClick={() => setSelectedHabit(h.id)}
            className="px-3 py-1.5 rounded-full text-xs cursor-pointer border transition-colors"
            style={{
              background: selectedHabit === h.id ? h.color + '20' : 'transparent',
              borderColor: selectedHabit === h.id ? h.color : 'var(--border)',
              color: 'var(--text)',
            }}>
            {h.emoji} {h.name}
          </button>
        ))}
      </div>

      {/* Heatmap */}
      <div className="overflow-x-auto rounded-xl p-4 border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        {data.habits.length === 0 ? (
          <p className="text-sm text-center py-8" style={{ color: 'var(--text-secondary)' }}>
            습관을 추가하면 히트맵이 표시됩니다.
          </p>
        ) : (
          <div className="relative">
            <svg width={svgWidth} height={svgHeight} className="block">
              {/* Month labels */}
              {monthLabels.map((ml, i) => (
                <text key={i} x={ml.col * (CELL_SIZE + CELL_GAP) + 40}
                  y={12} fontSize={10} fill="var(--text-secondary)">
                  {ml.text}
                </text>
              ))}

              {/* Day labels */}
              {DAY_LABELS.map((label, i) => (
                label && <text key={i} x={12} y={i * (CELL_SIZE + CELL_GAP) + 30 + CELL_SIZE - 2}
                  fontSize={10} fill="var(--text-secondary)" textAnchor="middle">
                  {label}
                </text>
              ))}

              {/* Cells */}
              {weeks.map((week, colIdx) =>
                week.map((day, rowIdx) => {
                  const dow = day.date.getDay();
                  const adjustedRow = dow === 0 ? 6 : dow - 1;

                  const total = activeHabits.filter(h => new Date(h.createdAt) <= day.date).length;
                  const done = activeHabits.filter(h =>
                    new Date(h.createdAt) <= day.date && data.logs[day.dateStr]?.[h.id]
                  ).length;
                  const ratio = total === 0 ? 0 : done / total;

                  return (
                    <rect
                      key={day.dateStr}
                      x={colIdx * (CELL_SIZE + CELL_GAP) + 30}
                      y={adjustedRow * (CELL_SIZE + CELL_GAP) + 20}
                      width={CELL_SIZE}
                      height={CELL_SIZE}
                      rx={2}
                      fill={getColor(ratio, habitColor)}
                      className="cursor-pointer"
                      onMouseEnter={e => {
                        const rect = (e.target as SVGRectElement).getBoundingClientRect();
                        setTooltip({
                          x: rect.left + rect.width / 2,
                          y: rect.top - 8,
                          text: `${formatDateKorean(day.date)} — ${done}/${total} 습관 완료`,
                        });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })
              )}
            </svg>

            {tooltip && (
              <div className="fixed z-50 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap pointer-events-none"
                style={{
                  background: 'var(--text)',
                  color: 'var(--bg)',
                  left: tooltip.x,
                  top: tooltip.y,
                  transform: 'translate(-50%, -100%)',
                }}>
                {tooltip.text}
              </div>
            )}
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-1 mt-3 justify-end text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span>적음</span>
          {[
            'var(--heatmap-empty)',
            'var(--heatmap-l1)',
            'var(--heatmap-l2)',
            'var(--heatmap-l3)',
            'var(--heatmap-l4)',
          ].map((color, i) => (
            <div key={i} className="w-3 h-3 rounded-sm" style={{ background: color }} />
          ))}
          <span>많음</span>
        </div>
      </div>
    </div>
  );
}
