#!/usr/bin/env python3
"""
ICP DeFi Hub - Portfolio Tracker
Tracks and manages user portfolios on ICP blockchain
"""

import asyncio
import logging
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
from datetime import datetime, timedelta
import json
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    import requests
    import pandas as pd
    import numpy as np
    from dataclasses import dataclass
except ImportError as e:
    print(f"Installing required dependencies: {e}")
    import subprocess
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'requests', 'pandas', 'numpy'])
    import requests
    import pandas as pd
    import numpy as np

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class TokenBalance:
    """Token balance information"""
    token_id: str
    symbol: str
    balance: float
    decimals: int
    price_usd: float
    value_usd: float


@dataclass
class LiquidityPosition:
    """Liquidity pool position"""
    pool_id: int
    token0: str
    token1: str
    liquidity: float
    amount0: float
    amount1: float
    reward_debt: float
    value_usd: float
    apr: float


@dataclass
class Portfolio:
    """Complete user portfolio"""
    user_id: str
    icp_balance: float
    tokens: List[TokenBalance]
    liquidity_positions: List[LiquidityPosition]
    total_value_usd: float
    pnl_24h: float
    pnl_7d: float
    pnl_30d: float
    last_updated: datetime


class PortfolioTracker:
    """Portfolio tracking and management"""

    def __init__(self, icp_rpc_url: str = "http://localhost:8000"):
        self.icp_rpc_url = icp_rpc_url
        self.price_cache: Dict[str, float] = {}
        self.cache_expiry = timedelta(minutes=5)
        self.last_cache_update: datetime = datetime.min

    async def get_portfolio(self, principal: str) -> Portfolio:
        """Get complete portfolio for a user"""
        logger.info(f"Fetching portfolio for {principal}")

        # Get ICP balance
        icp_balance = await self._get_icp_balance(principal)

        # Get ICRC-20 token balances
        tokens = await self._get_token_balances(principal)

        # Get liquidity positions
        liquidity_positions = await self._get_liquidity_positions(principal)

        # Calculate totals
        total_value_usd = (
            icp_balance * self._get_price('ICP') +
            sum(t.value_usd for t in tokens) +
            sum(lp.value_usd for lp in liquidity_positions)
        )

        # Calculate PnL
        pnl_24h, pnl_7d, pnl_30d = await self._calculate_pnl(principal, total_value_usd)

        portfolio = Portfolio(
            user_id=principal,
            icp_balance=icp_balance,
            tokens=tokens,
            liquidity_positions=liquidity_positions,
            total_value_usd=total_value_usd,
            pnl_24h=pnl_24h,
            pnl_7d=pnl_7d,
            pnl_30d=pnl_30d,
            last_updated=datetime.now()
        )

        logger.info(f"Portfolio value: ${total_value_usd:,.2f} (24h PnL: {pnl_24h:+.2f}%)")
        return portfolio

    async def _get_icp_balance(self, principal: str) -> float:
        """Get ICP balance for principal"""
        # In production, query ICP ledger canister
        # For demo, return mock balance
        return 100.0

    async def _get_token_balances(self, principal: str) -> List[TokenBalance]:
        """Get all ICRC-20 token balances"""
        # Supported tokens
        tokens = [
            {'id': 'USD*', 'symbol': 'USD*', 'decimals': 8},
            {'id': 'WICP', 'symbol': 'WICP', 'decimals': 8},
            {'id': 'ICX', 'symbol': 'ICX', 'decimals': 8},
            {'id': 'GYRO', 'symbol': 'GYRO', 'decimals': 8},
            {'id': 'KONG', 'symbol': 'KONG', 'decimals': 8},
        ]

        balances = []
        for token in tokens:
            # Mock balances - in production query token canisters
            balance = np.random.uniform(10, 10000)
            price = self._get_price(token['symbol'])
            value = balance * price

            balances.append(TokenBalance(
                token_id=token['id'],
                symbol=token['symbol'],
                balance=balance,
                decimals=token['decimals'],
                price_usd=price,
                value_usd=value
            ))

        return balances

    async def _get_liquidity_positions(self, principal: str) -> List[LiquidityPosition]:
        """Get user's liquidity pool positions"""
        # Mock positions - in production query DeFi hub canister
        positions = []

        # Add a sample liquidity position
        positions.append(LiquidityPosition(
            pool_id=1,
            token0='ICP',
            token1='USD*',
            liquidity=500000000000,
            amount0=2.0,
            amount1=104.0,
            reward_debt=0.0,
            value_usd=2.0 * self._get_price('ICP') + 104.0 * self._get_price('USD*'),
            apr=12.5
        ))

        return positions

    async def _calculate_pnl(self, principal: str, current_value: float) -> tuple:
        """Calculate PnL over different time periods"""
        # In production, query historical data
        # For demo, return mock values
        pnl_24h = np.random.uniform(-5, 10)
        pnl_7d = np.random.uniform(-15, 25)
        pnl_30d = np.random.uniform(-30, 50)

        return pnl_24h, pnl_7d, pnl_30d

    def _get_price(self, symbol: str) -> float:
        """Get token price with caching"""
        now = datetime.now()

        # Check cache
        if symbol in self.price_cache and (now - self.last_cache_update) < self.cache_expiry:
            return self.price_cache[symbol]

        # Mock prices - in production query price oracle
        prices = {
            'ICP': 12.50,
            'USD*': 1.00,
            'WICP': 12.48,
            'ICX': 0.85,
            'GYRO': 1.00,
            'KONG': 2.35,
            'SON': 0.45,
        }

        price = prices.get(symbol, 1.0)
        self.price_cache[symbol] = price
        self.last_cache_update = now

        return price

    async def get_portfolio_history(self, principal: str, days: int = 30) -> pd.DataFrame:
        """Get historical portfolio value"""
        dates = pd.date_range(end=datetime.now(), periods=days, freq='D')

        # Mock historical data
        base_value = 100000
        values = []
        for i, date in enumerate(dates):
            daily_return = np.random.normal(0.02, 0.05)  # 2% daily return with 5% volatility
            base_value *= (1 + daily_return)
            values.append({
                'timestamp': date,
                'value_usd': base_value,
                'pnl_percent': (base_value - 100000) / 100000 * 100
            })

        return pd.DataFrame(values)

    def export_portfolio(self, portfolio: Portfolio, format: str = 'json') -> str:
        """Export portfolio to file"""
        if format == 'json':
            data = asdict(portfolio)
            data['last_updated'] = portfolio.last_updated.isoformat()
            return json.dumps(data, indent=2)

        elif format == 'csv':
            # Export token balances
            tokens_df = pd.DataFrame([asdict(t) for t in portfolio.tokens])
            return tokens_df.to_csv(index=False)

        else:
            raise ValueError(f"Unsupported format: {format}")


async def main():
    """Main demo"""
    tracker = PortfolioTracker()

    # Demo principal
    principal = "rdx6y-7qo2h-dsg7l-2jyyh-jd75m-yl6i2-yw5wq-zgy6c-t2p7v-sae2f-aqe"

    # Get portfolio
    portfolio = await tracker.get_portfolio(principal)

    # Print summary
    print("\n" + "="*60)
    print(f"Portfolio for {principal[:20]}...")
    print("="*60)
    print(f"ICP Balance:      {portfolio.icp_balance:.4f} ICP")
    print(f"Total Value:      ${portfolio.total_value_usd:,.2f}")
    print(f"24h PnL:          {portfolio.pnl_24h:+.2f}%")
    print(f"7d PnL:           {portfolio.pnl_7d:+.2f}%")
    print(f"30d PnL:          {portfolio.pnl_30d:+.2f}%")
    print(f"\nToken Holdings:   {len(portfolio.tokens)}")
    print(f"Liquidity Pools:  {len(portfolio.liquidity_positions)}")
    print("="*60)

    # Export portfolio
    export_json = tracker.export_portfolio(portfolio, 'json')
    print("\nPortfolio exported successfully!")

    # Get history
    history = await tracker.get_portfolio_history(principal, days=30)
    print(f"\nHistorical data points: {len(history)}")


if __name__ == '__main__':
    asyncio.run(main())
