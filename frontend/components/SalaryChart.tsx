'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SalaryRange {
  min: number;
  median: number;
  max: number;
}

interface SalaryChartProps {
  finalOffer: number;
  marketRange: SalaryRange;
}

export default function SalaryChart({ finalOffer, marketRange }: SalaryChartProps) {
  const data = [
    {
      name: 'Market Min',
      value: marketRange.min,
      fill: '#94a3b8',
    },
    {
      name: 'Market Median',
      value: marketRange.median,
      fill: '#3b82f6',
    },
    {
      name: 'Market Max',
      value: marketRange.max,
      fill: '#1e40af',
    },
    {
      name: 'Your Offer',
      value: finalOffer,
      fill: finalOffer >= marketRange.median ? '#10b981' : '#f59e0b',
    },
  ];

  const formatCurrency = (value: number) => {
    return `$${(value / 1000).toFixed(0)}k`;
  };

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis
            dataKey="name"
            stroke="#fff"
            tick={{ fill: '#fff' }}
            tickLine={{ stroke: '#fff' }}
          />
          <YAxis
            stroke="#fff"
            tick={{ fill: '#fff' }}
            tickLine={{ stroke: '#fff' }}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(30, 30, 50, 0.95)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '8px',
              color: '#fff',
            }}
            formatter={(value: number) => [`$${value.toLocaleString()}`, 'Salary']}
          />
          <Legend
            wrapperStyle={{ color: '#fff' }}
            iconType="circle"
          />
          <Bar
            dataKey="value"
            name="Salary"
            radius={[8, 8, 0, 0]}
            isAnimationActive={true}
            animationDuration={1000}
            animationBegin={0}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
