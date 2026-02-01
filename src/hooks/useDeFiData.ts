'use client';

import { useState, useEffect } from 'react';
import { useICPWallet } from './useICPWallet';

interface Token {
  id: string;
  symbol: string;
  name: string;
  decimals: number;
  totalSupply: bigint;
  icon: string;
}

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

interface AnalyticsData {
  totalVolume24h: bigint;
  totalLiquidity: bigint;
  activeUsers24h: number;
  totalTransactions: number;
  tvl: number;
}

// Mock data for demo
const mockTokens: Token[] = [
  { id: 'ICP', symbol: 'ICP', name: 'Internet Computer', decimals: 8, totalSupply: BigInt(50000000000000000), icon: '/icp.png' },
  { id: 'USD*', symbol: 'USD*', name: 'USD Stablecoin', decimals: 8, totalSupply: BigInt(1000000000000000), icon: '/usd.png' },
  { id: 'WICP', symbol: 'WICP', name: 'Wrapped ICP', decimals: 8, totalSupply: BigInt(2000000000000000), icon: '/wicp.png' },
  { id: 'ICX', symbol: 'ICX', name: 'ICX Token', decimals: 8, totalSupply: BigInt(1000000000000000), icon: '/icx.png' },
  { id: 'GYRO', symbol: 'GYRO', name: 'Gyro Stablecoin', decimals: 8, totalSupply: BigInt(500000000000000), icon: '/gyro.png' },
  { id: 'KONG', symbol: 'KONG', name: 'KONG Token', decimals: 8, totalSupply: BigInt(100000000000000), icon: '/kong.png' },
];

const mockPools: Pool[] = [
  {
    id: 1,
    token0: 'ICP',
    token1: 'USD*',
    reserve0: BigInt(10000000000000),
    reserve1: BigInt(520000000000000),
    totalLiquidity: BigInt(25000000000000000),
    apr: 12.5,
    volume24h: BigInt(5200000000000),
    feeRate: 0.003,
  },
  {
    id: 2,
    token0: 'ICP',
    token1: 'WICP',
    reserve0: BigInt(8000000000000),
    reserve1: BigInt(7800000000000000),
    totalLiquidity: BigInt(18000000000000000),
    apr: 8.3,
    volume24h: BigInt(3800000000000),
    feeRate: 0.003,
  },
  {
    id: 3,
    token0: 'ICX',
    token1: 'ICP',
    reserve0: BigInt(150000000000000),
    reserve1: BigInt(7500000000000),
    totalLiquidity: BigInt(12000000000000000),
    apr: 15.7,
    volume24h: BigInt(2100000000000),
    feeRate: 0.003,
  },
  {
    id: 4,
    token0: 'GYRO',
    token1: 'ICP',
    reserve0: BigInt(200000000000000),
    reserve1: BigInt(5200000000000),
    totalLiquidity: BigInt(8500000000000000),
    apr: 6.2,
    volume24h: BigInt(1500000000000),
    feeRate: 0.003,
  },
  {
    id: 5,
    token0: 'KONG',
    token1: 'ICP',
    reserve0: BigInt(50000000000000),
    reserve1: BigInt(2800000000000),
    totalLiquidity: BigInt(5200000000000000),
    apr: 18.9,
    volume24h: BigInt(900000000000),
    feeRate: 0.003,
  },
  {
    id: 6,
    token0: 'SON',
    token1: 'ICP',
    reserve0: BigInt(80000000000000),
    reserve1: BigInt(3500000000000),
    totalLiquidity: BigInt(4200000000000000),
    apr: 14.2,
    volume24h: BigInt(750000000000),
    feeRate: 0.003,
  },
];

const mockAnalytics: AnalyticsData = {
  totalVolume24h: BigInt(14250000000000),
  totalLiquidity: BigInt(72900000000000000),
  activeUsers24h: 342,
  totalTransactions: 15234,
  tvl: 72900000,
};

const mockPortfolio: Portfolio = {
  userId: 'demo-user',
  icpBalance: BigInt(10000000000), // 100 ICP
  tokens: [
    ['USD*', BigInt(50000000000)],
    ['ICX', BigInt(10000000000)],
    ['GYRO', BigInt(25000000000)],
  ],
  liquidityPositions: [
    {
      poolId: 1,
      liquidity: BigInt(500000000000),
      amount0: BigInt(2000000000),
      amount1: BigInt(104000000000),
      rewardDebt: BigInt(0),
    },
  ],
  totalValueUsd: 125000,
  pnl24h: 2.34,
  pnl7d: 8.76,
};

export function useDeFiData(principal?: string) {
  const [pools, setPools] = useState<Pool[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | undefined>();
  const [userPortfolio, setUserPortfolio] = useState<Portfolio | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load mock data
    const loadData = async () => {
      setLoading(true);

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));

      setTokens(mockTokens);
      setPools(mockPools);
      setAnalytics(mockAnalytics);

      setLoading(false);
    };

    loadData();
  }, []);

  useEffect(() => {
    // Load user portfolio when connected
    if (principal) {
      setUserPortfolio(mockPortfolio);
    } else {
      setUserPortfolio(undefined);
    }
  }, [principal]);

  const swap = async (poolId: number, amountIn: bigint, tokenIn: string, tokenOut: string) => {
    // Mock swap implementation
    await new Promise(resolve => setTimeout(resolve, 1000));
    return BigInt(1020000000); // Return output amount
  };

  const addLiquidity = async (poolId: number, amount0: bigint, amount1: bigint) => {
    // Mock add liquidity implementation
    await new Promise(resolve => setTimeout(resolve, 1000));
    return BigInt(500000000000);
  };

  const removeLiquidity = async (poolId: number, liquidityAmount: bigint) => {
    // Mock remove liquidity implementation
    await new Promise(resolve => setTimeout(resolve, 1000));
    return [BigInt(2000000000), BigInt(104000000000)];
  };

  return {
    pools,
    tokens,
    analytics,
    userPortfolio,
    loading,
    swap,
    addLiquidity,
    removeLiquidity,
  };
}
