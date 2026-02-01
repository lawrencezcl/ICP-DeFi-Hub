'use client';

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface AnalyticsData {
  totalVolume24h: bigint;
  totalLiquidity: bigint;
  activeUsers24h: number;
  totalTransactions: number;
  tvl: number;
}

interface AnalyticsChartProps {
  analytics?: AnalyticsData;
}

// Mock time series data
const timeSeriesData = [
  { time: '00:00', volume: 1200000, liquidity: 45000000, users: 120 },
  { time: '04:00', volume: 800000, liquidity: 44500000, users: 85 },
  { time: '08:00', volume: 1500000, liquidity: 46000000, users: 180 },
  { time: '12:00', volume: 2200000, liquidity: 48500000, users: 250 },
  { time: '16:00', volume: 1800000, liquidity: 48000000, users: 210 },
  { time: '20:00', volume: 2500000, liquidity: 50000000, users: 320 },
];

const poolData = [
  { name: 'ICP/USD*', volume: 5200000, tvl: 25000000, apr: 12.5 },
  { name: 'ICP/WICP', volume: 3800000, tvl: 18000000, apr: 8.3 },
  { name: 'ICX/ICP', volume: 2100000, tvl: 12000000, apr: 15.7 },
  { name: 'GYRO/ICP', volume: 1500000, tvl: 8500000, apr: 6.2 },
  { name: 'KONG/ICP', volume: 900000, tvl: 5200000, apr: 18.9 },
];

export default function AnalyticsChart({ analytics }: AnalyticsChartProps) {
  if (!analytics) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>Loading analytics data...</p>
      </div>
    );
  }

  const formatValue = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-icp-blue/20 to-icp-blue/5 rounded-xl p-5">
          <p className="text-gray-400 text-sm mb-1">Total Value Locked</p>
          <p className="text-2xl font-bold">{formatValue(analytics.tvl)}</p>
          <p className="text-green-500 text-sm mt-1">+5.2% 24h</p>
        </div>
        <div className="bg-gradient-to-br from-icp-accent/20 to-icp-accent/5 rounded-xl p-5">
          <p className="text-gray-400 text-sm mb-1">24h Volume</p>
          <p className="text-2xl font-bold">{formatValue(Number(analytics.totalVolume24h) / 100000000)}</p>
          <p className="text-green-500 text-sm mt-1">+12.8% 24h</p>
        </div>
        <div className="bg-gradient-to-br from-icp-purple/20 to-icp-purple/5 rounded-xl p-5">
          <p className="text-gray-400 text-sm mb-1">Active Users (24h)</p>
          <p className="text-2xl font-bold">{analytics.activeUsers24h}</p>
          <p className="text-green-500 text-sm mt-1">+8.4% 24h</p>
        </div>
        <div className="bg-gradient-to-br from-green-500/20 to-green-500/5 rounded-xl p-5">
          <p className="text-gray-400 text-sm mb-1">Total Transactions</p>
          <p className="text-2xl font-bold">{analytics.totalTransactions.toLocaleString()}</p>
          <p className="text-gray-400 text-sm mt-1">All time</p>
        </div>
      </div>

      {/* Volume & Liquidity Chart */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Volume & Liquidity Over Time</h3>
        <div className="glass rounded-xl p-4">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={timeSeriesData}>
              <defs>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1B88CC" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1B88CC" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="liquidityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00D4AA" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00D4AA" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="time" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" tickFormatter={formatValue} />
              <Tooltip
                contentStyle={{ backgroundColor: 'rgba(10, 22, 40, 0.9)', border: '1px solid rgba(255,255,255,0.1)' }}
                formatter={(value: number) => formatValue(value)}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="volume"
                stroke="#1B88CC"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#volumeGradient)"
                name="Volume"
              />
              <Area
                type="monotone"
                dataKey="liquidity"
                stroke="#00D4AA"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#liquidityGradient)"
                name="Liquidity"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Activity Chart */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">User Activity (24h)</h3>
          <div className="glass rounded-xl p-4">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="time" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(10, 22, 40, 0.9)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#6366F1"
                  strokeWidth={2}
                  dot={{ fill: '#6366F1', strokeWidth: 2, r: 4 }}
                  name="Active Users"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Pools */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Top Pools by Volume</h3>
          <div className="glass rounded-xl p-4">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={poolData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis type="number" stroke="#9CA3AF" tickFormatter={formatValue} />
                <YAxis dataKey="name" type="category" stroke="#9CA3AF" width={80} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(10, 22, 40, 0.9)', border: '1px solid rgba(255,255,255,0.1)' }}
                  formatter={(value: number) => formatValue(value)}
                />
                <Bar dataKey="volume" fill="#1B88CC" radius={[0, 4, 4, 0]} name="Volume" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pool Stats Table */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Pool Performance</h3>
        <div className="glass rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left p-4 text-gray-400 font-medium">Pool</th>
                <th className="text-right p-4 text-gray-400 font-medium">Volume (24h)</th>
                <th className="text-right p-4 text-gray-400 font-medium">TVL</th>
                <th className="text-right p-4 text-gray-400 font-medium">APR</th>
              </tr>
            </thead>
            <tbody>
              {poolData.map((pool) => (
                <tr key={pool.name} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 font-medium">{pool.name}</td>
                  <td className="p-4 text-right text-icp-blue">{formatValue(pool.volume)}</td>
                  <td className="p-4 text-right text-icp-accent">{formatValue(pool.tvl)}</td>
                  <td className="p-4 text-right text-green-500">{pool.apr}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
