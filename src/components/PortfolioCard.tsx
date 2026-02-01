'use client';

import { Wallet, TrendingUp, TrendingDown, Coins } from 'lucide-react';

interface LiquidityPosition {
  poolId: number;
  liquidity: bigint;
  amount0: bigint;
  amount1: bigint;
  rewardDebt: bigint;
}

interface Portfolio {
  userId: string;
  icpBalance: bigint;
  tokens: [string, bigint][];
  liquidityPositions: LiquidityPosition[];
  totalValueUsd: number;
  pnl24h: number;
  pnl7d: number;
}

interface PortfolioCardProps {
  portfolio?: Portfolio;
}

export default function PortfolioCard({ portfolio }: PortfolioCardProps) {
  if (!portfolio) {
    return (
      <div className="text-center py-8 text-gray-400">
        <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>Connect wallet to view portfolio</p>
      </div>
    );
  }

  const pnl24hPositive = portfolio.pnl24h >= 0;
  const pnl7dPositive = portfolio.pnl7d >= 0;

  return (
    <div className="space-y-6">
      {/* PnL Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
            <TrendingUp className="w-4 h-4" />
            24h PnL
          </div>
          <p className={`text-lg font-bold ${pnl24hPositive ? 'text-green-500' : 'text-red-500'}`}>
            {pnl24hPositive ? '+' : ''}{portfolio.pnl24h.toFixed(2)}%
          </p>
        </div>
        <div className="bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
            <TrendingDown className="w-4 h-4" />
            7d PnL
          </div>
          <p className={`text-lg font-bold ${pnl7dPositive ? 'text-green-500' : 'text-red-500'}`}>
            {pnl7dPositive ? '+' : ''}{portfolio.pnl7d.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* ICP Balance */}
      <div className="bg-gradient-to-r from-icp-blue/20 to-icp-accent/20 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">ICP Balance</p>
            <p className="text-2xl font-bold">{Number(portfolio.icpBalance) / 100000000:.4f} ICP</p>
          </div>
          <div className="w-10 h-10 bg-icp-blue/30 rounded-lg flex items-center justify-center">
            <Wallet className="w-5 h-5 text-icp-blue" />
          </div>
        </div>
      </div>

      {/* Tokens */}
      {portfolio.tokens.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
            <Coins className="w-4 h-4" />
            Tokens ({portfolio.tokens.length})
          </h3>
          <div className="space-y-2">
            {portfolio.tokens.map(([tokenId, balance]) => (
              <div key={tokenId} className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-2">
                <div>
                  <p className="font-semibold">{tokenId}</p>
                  <p className="text-sm text-gray-400">{tokenId}</p>
                </div>
                <p className="font-mono">{Number(balance) / 100000000:.4f}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Liquidity Positions */}
      {portfolio.liquidityPositions.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-3">
            Liquidity Positions ({portfolio.liquidityPositions.length})
          </h3>
          <div className="space-y-2">
            {portfolio.liquidityPositions.map((position, idx) => (
              <div key={idx} className="bg-white/5 rounded-lg px-4 py-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Pool #{position.poolId}</span>
                  <span className="text-xs bg-icp-blue/20 text-icp-blue px-2 py-1 rounded">
                    Active
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-gray-400">Token 0</p>
                    <p className="font-mono">{Number(position.amount0) / 100000000:.4f}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Token 1</p>
                    <p className="font-mono">{Number(position.amount1) / 100000000:.4f}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {portfolio.tokens.length === 0 && portfolio.liquidityPositions.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          <Coins className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No assets yet. Start trading or add liquidity!</p>
        </div>
      )}
    </div>
  );
}
