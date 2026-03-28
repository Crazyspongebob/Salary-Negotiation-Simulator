'use client';

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface TacticsRadarProps {
  tacticsUsed: string[];
}

const ALL_TACTICS = [
  'Anchoring',
  'Silence',
  'Market Data',
  'Alternatives',
  'Concessions',
  'Timing',
  'Collaboration',
  'Framing',
  'Questions'
];

export default function TacticsRadar({ tacticsUsed }: TacticsRadarProps) {
  const data = ALL_TACTICS.map(tactic => ({
    tactic: tactic,
    used: tacticsUsed.includes(tactic) ? 1 : 0,
    fullMark: 1,
  }));

  const usedCount = tacticsUsed.length;
  const totalCount = ALL_TACTICS.length;
  const percentage = Math.round((usedCount / totalCount) * 100);

  return (
    <div className="space-y-4">
      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis
              dataKey="tactic"
              tick={{ fill: '#fff', fontSize: 11 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 1]}
              tick={{ fill: '#fff' }}
              tickCount={2}
              tickFormatter={(value) => value === 1 ? 'Used' : 'Not Used'}
            />
            <Radar
              name="Tactics Used"
              dataKey="used"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.6}
              isAnimationActive={true}
              animationDuration={1000}
              animationBegin={0}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="text-center">
        <div className="inline-flex items-center gap-3 bg-white/10 rounded-full px-6 py-3 border border-white/20">
          <div className="text-2xl font-bold text-green-400">
            {usedCount}/{totalCount}
          </div>
          <div className="text-white text-sm">
            tactics used ({percentage}%)
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 justify-center mt-4">
        {tacticsUsed.map(tactic => (
          <span
            key={tactic}
            className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm border border-green-500/30"
          >
            {tactic}
          </span>
        ))}
        {ALL_TACTICS
          .filter(t => !tacticsUsed.includes(t))
          .map(tactic => (
            <span
              key={tactic}
              className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm border border-gray-500/30"
            >
              {tactic}
            </span>
          ))}
      </div>
    </div>
  );
}
