'use client';

import { Droplets, TrendingUp, DollarSign, ExternalLink } from 'lucide-react';

interface Pool {
  id: number;
  token0: string;
  token1: string;
  reserve0: bigint;
  reserve1: bigint;
  totalLiquidity: bigint;
  apr: number;
  volume24h: bigint;
  feeRate: number;
}

interface PoolCardProps {
  pool: Pool;
}

export default function PoolCard({ pool }: PoolCardProps) {
  const liquidity = Number(pool.totalLiquidity) / 100000000;
  const volume24h = Number(pool.volume24h) / 100000000;
  const feeRatePercent = pool.feeRate * 100;

  return (
    <div className="glass rounded-xl p-5 hover:scale-[1.02] transition-transform cursor-pointer">
      {/* Pool Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 bg-icp-blue rounded-full flex items-center justify-center text-xs font-bold border-2 border-icp-dark">
              {pool.token0.slice(0, 2).toUpperCase()}
            </div>
            <div className="w-8 h-8 bg-icp-accent rounded-full flex items-center justify-center text-xs font-bold border-2 border-icp-dark">
              {pool.token1.slice(0, 2).toUpperCase()}
            </div>
          </div>
          <div>
            <h3 className="font-semibold">{pool.token0}/{pool.token1}</h3>
            <p className="text-xs text-gray-400">Pool #{pool.id}</p>
          </div>
        </div>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <ExternalLink className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* Stats */}
      <div className="space-y-3">
        {/* Liquidity */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Droplets className="w-4 h-4" />
            Liquidity
          </div>
          <p className="font-semibold">${liquidity.toFixed(2)}</p>
        </div>

        {/* APR */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <TrendingUp className="w-4 h-4 text-green-500" />
            APR
          </div>
          <p className="font-semibold text-green-500">{pool.apr.toFixed(2)}%</p>
        </div>

        {/* 24h Volume */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <DollarSign className="w-4 h-4" />
            24h Volume
          </div>
          <p className="font-semibold">${volume24h.toFixed(2)}</p>
        </div>

        {/* Fee Rate */}
        <div className="flex items-center justify-between">
          <div className="text-gray-400 text-sm">Fee Rate</div>
          <p className="font-semibold text-icp-accent">{feeRatePercent.toFixed(2)}%</p>
        </div>
      </div>

      {/* Reserves (hidden on small screens) */}
      <div className="mt-4 pt-4 border-t border-white/10 hidden sm:block">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className="text-gray-400 mb-1">{pool.token0} Reserve</p>
            <p className="font-mono">{(Number(pool.reserve0) / 100000000).toFixed(4)}</p>
          </div>
          <div>
            <p className="text-gray-400 mb-1">{pool.token1} Reserve</p>
            <p className="font-mono">{(Number(pool.reserve1) / 100000000).toFixed(4)}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button className="py-2 bg-icp-blue/20 hover:bg-icp-blue/30 text-icp-blue rounded-lg text-sm font-medium transition-colors">
          Add Liquidity
        </button>
        <button className="py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors">
          Swap
        </button>
      </div>
    </div>
  );
}
