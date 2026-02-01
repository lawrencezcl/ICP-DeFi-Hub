#!/usr/bin/env python3
"""
ICP DeFi Hub - Analytics Engine
Provides analytics and insights for ICP DeFi ecosystem
"""

import asyncio
import logging
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime, timedelta
import json
import sys
import os

import pandas as pd
import numpy as np

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class PoolAnalytics:
    """Analytics for a single pool"""
    pool_id: int
    token0: str
    token1: str
    tvl_usd: float
    volume_24h: float
    volume_7d: float
    apr: float
    fee_rate: float
    lp_count: int
    price_0: float
    price_1: float
    price_impact: float


@dataclass
class GlobalAnalytics:
    """Global DeFi analytics"""
    total_tvl: float
    total_volume_24h: float
    total_volume_7d: float
    active_pools: int
    active_users_24h: int
    total_transactions: int
    average_apr: float
    top_pools_by_volume: List[int]
    top_pools_by_tvl: List[int]


@dataclass
class TradeRecommendation:
    """Trading recommendation"""
    action: str  # 'buy', 'sell', 'hold', 'add_liquidity', 'remove_liquidity'
    token: str
    pool_id: Optional[int]
    reason: str
    confidence: float  # 0-1
    expected_return: float


class AnalyticsEngine:
    """Analytics engine for ICP DeFi data"""

    def __init__(self):
        self.pools_data: Dict[int, pd.DataFrame] = {}
        self.price_data: Dict[str, pd.DataFrame] = {}

    async def analyze_pool(self, pool_id: int) -> PoolAnalytics:
        """Analyze a specific pool"""
        logger.info(f"Analyzing pool {pool_id}")

        # Mock pool data - in production query canisters
        pools = {
            1: {'token0': 'ICP', 'token1': 'USD*', 'reserve0': 10000, 'reserve1': 520000},
            2: {'token0': 'ICP', 'token1': 'WICP', 'reserve0': 8000, 'reserve1': 78000},
            3: {'token0': 'ICX', 'token1': 'ICP', 'reserve0': 150000, 'reserve1': 7500},
            4: {'token0': 'GYRO', 'token1': 'ICP', 'reserve0': 200000, 'reserve1': 5200},
            5: {'token0': 'KONG', 'token1': 'ICP', 'reserve0': 50000, 'reserve1': 2800},
        }

        if pool_id not in pools:
            raise ValueError(f"Pool {pool_id} not found")

        pool = pools[pool_id]

        # Calculate metrics
        reserve0 = pool['reserve0']
        reserve1 = pool['reserve1']

        # Mock prices
        prices = {'ICP': 12.50, 'USD*': 1.00, 'WICP': 12.48, 'ICX': 0.85, 'GYRO': 1.00, 'KONG': 2.35}
        price0 = prices.get(pool['token0'], 1.0)
        price1 = prices.get(pool['token1'], 1.0)

        tvl_usd = reserve0 * price0 + reserve1 * price1
        volume_24h = tvl_usd * np.random.uniform(0.05, 0.15)
        volume_7d = volume_24h * np.random.uniform(5, 10)

        # Calculate APR based on fees
        fee_rate = 0.003
        daily_fees = volume_24h * fee_rate
        annual_fees = daily_fees * 365
        apr = (annual_fees / tvl_usd) * 100 if tvl_usd > 0 else 0

        # Price impact calculation
        price_impact = self._calculate_price_impact(pool_id, 1000)

        analytics = PoolAnalytics(
            pool_id=pool_id,
            token0=pool['token0'],
            token1=pool['token1'],
            tvl_usd=tvl_usd,
            volume_24h=volume_24h,
            volume_7d=volume_7d,
            apr=apr,
            fee_rate=fee_rate,
            lp_count=np.random.randint(10, 200),
            price_0=price0,
            price_1=price1,
            price_impact=price_impact
        )

        logger.info(f"Pool {pool_id}: TVL=${tvl_usd:,.0f}, APR={apr:.2f}%")
        return analytics

    async def analyze_global(self) -> GlobalAnalytics:
        """Analyze global DeFi metrics"""
        logger.info("Analyzing global DeFi metrics")

        pool_analytics = await asyncio.gather(*[
            self.analyze_pool(i) for i in range(1, 6)
        ])

        total_tvl = sum(p.tvl_usd for p in pool_analytics)
        total_volume_24h = sum(p.volume_24h for p in pool_analytics)
        total_volume_7d = sum(p.volume_7d for p in pool_analytics)
        average_apr = sum(p.apr for p in pool_analytics) / len(pool_analytics)

        # Sort pools by different metrics
        sorted_by_volume = sorted(pool_analytics, key=lambda p: p.volume_24h, reverse=True)
        sorted_by_tvl = sorted(pool_analytics, key=lambda p: p.tvl_usd, reverse=True)

        global_analytics = GlobalAnalytics(
            total_tvl=total_tvl,
            total_volume_24h=total_volume_24h,
            total_volume_7d=total_volume_7d,
            active_pools=len(pool_analytics),
            active_users_24h=np.random.randint(200, 500),
            total_transactions=np.random.randint(10000, 20000),
            average_apr=average_apr,
            top_pools_by_volume=[p.pool_id for p in sorted_by_volume],
            top_pools_by_tvl=[p.pool_id for p in sorted_by_tvl]
        )

        logger.info(f"Global TVL: ${total_tvl:,.0f}")
        return global_analytics

    def _calculate_price_impact(self, pool_id: int, trade_amount: float) -> float:
        """Calculate price impact for a trade"""
        # Simplified price impact formula
        # impact = trade_amount / (2 * pool_liquidity)
        pools_liquidity = {
            1: 25000000,
            2: 18000000,
            3: 12000000,
            4: 8500000,
            5: 5200000,
        }

        liquidity = pools_liquidity.get(pool_id, 10000000)
        impact = (trade_amount / (2 * liquidity)) * 100

        return min(impact, 10)  # Cap at 10%

    async def get_yield_opportunities(self, min_apr: float = 10.0) -> List[PoolAnalytics]:
        """Find best yield farming opportunities"""
        logger.info(f"Finding yield opportunities with min APR {min_apr}%")

        pool_analytics = await asyncio.gather(*[
            self.analyze_pool(i) for i in range(1, 6)
        ])

        # Filter by APR
        opportunities = [p for p in pool_analytics if p.apr >= min_apr]

        # Sort by APR
        opportunities.sort(key=lambda p: p.apr, reverse=True)

        logger.info(f"Found {len(opportunities)} yield opportunities")
        for opp in opportunities[:3]:
            logger.info(f"  Pool {opp.pool_id} ({opp.token0}/{opp.token1}): {opp.apr:.2f}% APR")

        return opportunities

    async def get_trade_recommendations(self, portfolio_value: float) -> List[TradeRecommendation]:
        """Get trading recommendations based on market conditions"""
        recommendations = []

        # Analyze all pools
        opportunities = await self.get_yield_opportunities(min_apr=0)

        # Recommendation 1: Add liquidity to high APR pools
        if opportunities and opportunities[0].apr > 15:
            best_pool = opportunities[0]
            recommendations.append(TradeRecommendation(
                action='add_liquidity',
                token=f"{best_pool.token0}/{best_pool.token1}",
                pool_id=best_pool.pool_id,
                reason=f"High APR of {best_pool.apr:.2f}% compared to average",
                confidence=0.85,
                expected_return=best_pool.apr
            ))

        # Recommendation 2: Consider rebalancing
        global_analytics = await self.analyze_global()
        if global_analytics.average_apr > 12:
            recommendations.append(TradeRecommendation(
                action='rebalance',
                token='Portfolio',
                pool_id=None,
                reason=f"Market APR is elevated ({global_analytics.average_apr:.2f}%), consider increasing DeFi exposure",
                confidence=0.70,
                expected_return=global_analytics.average_apr
            ))

        # Recommendation 3: Diversify across pools
        if len(opportunities) >= 3:
            recommendations.append(TradeRecommendation(
                action='diversify',
                token='Multiple',
                pool_id=None,
                reason=f"Spread liquidity across {min(3, len(opportunities))} top-yielding pools to reduce risk",
                confidence=0.75,
                expected_return=sum(p.apr for p in opportunities[:3]) / 3
            ))

        return recommendations

    async def get_arbitrage_opportunities(self) -> List[Dict]:
        """Find arbitrage opportunities across pools"""
        # Mock arbitrage detection
        opportunities = []

        # In production, compare prices across pools
        # For demo, return empty list
        return opportunities

    def generate_report(self, global_analytics: GlobalAnalytics, pools: List[PoolAnalytics]) -> str:
        """Generate analytics report"""
        report = []
        report.append("="*70)
        report.append("ICP DeFi Hub - Analytics Report")
        report.append(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        report.append("="*70)
        report.append("")

        # Global metrics
        report.append("GLOBAL METRICS")
        report.append("-"*70)
        report.append(f"Total Value Locked:        ${global_analytics.total_tvl:,.2f}")
        report.append(f"24h Trading Volume:        ${global_analytics.total_volume_24h:,.2f}")
        report.append(f"7d Trading Volume:         ${global_analytics.total_volume_7d:,.2f}")
        report.append(f"Active Pools:              {global_analytics.active_pools}")
        report.append(f"Active Users (24h):        {global_analytics.active_users_24h}")
        report.append(f"Total Transactions:        {global_analytics.total_transactions:,}")
        report.append(f"Average APR:               {global_analytics.average_apr:.2f}%")
        report.append("")

        # Top pools
        report.append("TOP POOLS BY VOLUME")
        report.append("-"*70)
        for pool in pools:
            if pool.pool_id in global_analytics.top_pools_by_volume[:3]:
                report.append(
                    f"  Pool {pool.pool_id} ({pool.token0}/{pool.token1}): "
                    f"${pool.volume_24h:,.0f} (APR: {pool.apr:.2f}%)"
                )
        report.append("")

        # Yield opportunities
        report.append("YIELD OPPORTUNITIES")
        report.append("-"*70)
        sorted_pools = sorted(pools, key=lambda p: p.apr, reverse=True)
        for pool in sorted_pools[:5]:
            report.append(
                f"  Pool {pool.pool_id} ({pool.token0}/{pool.token1}): "
                f"TVL: ${pool.tvl_usd:,.0f} | APR: {pool.apr:.2f}% | Volume: ${pool.volume_24h:,.0f}"
            )
        report.append("")

        report.append("="*70)

        return "\n".join(report)


async def main():
    """Main demo"""
    engine = AnalyticsEngine()

    # Analyze all pools
    print("\nAnalyzing pools...")
    pool_analytics = await asyncio.gather(*[
        engine.analyze_pool(i) for i in range(1, 6)
    ])

    # Get global analytics
    print("\nCalculating global metrics...")
    global_analytics = await engine.analyze_global()

    # Get recommendations
    print("\nGenerating recommendations...")
    recommendations = await engine.get_trade_recommendations(100000)

    # Print report
    report = engine.generate_report(global_analytics, pool_analytics)
    print("\n" + report)

    # Print recommendations
    print("\nRECOMMENDATIONS")
    print("-"*70)
    for rec in recommendations:
        print(f"\nAction: {rec.action}")
        print(f"Target: {rec.token}")
        print(f"Reason: {rec.reason}")
        print(f"Confidence: {rec.confidence*100:.0f}%")
        print(f"Expected Return: {rec.expected_return:.2f}%")

    print("\n" + "="*70)
    print("Analytics engine demo complete!")


if __name__ == '__main__':
    asyncio.run(main())
