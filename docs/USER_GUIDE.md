# ICP DeFi Hub - User Guide

## Getting Started

Welcome to ICP DeFi Hub, your comprehensive DeFi dashboard for the Internet Computer ecosystem.

## Table of Contents

1. [Connecting Your Wallet](#connecting-your-wallet)
2. [Portfolio Management](#portfolio-management)
3. [Swapping Tokens](#swapping-tokens)
4. [Liquidity Pools](#liquidity-pools)
5. [Analytics and Insights](#analytics-and-insights)
6. [Security Best Practices](#security-best-practices)
7. [FAQ](#faq)

## Connecting Your Wallet

### Internet Identity Setup

ICP DeFi Hub uses **Internet Identity** for secure, anonymous authentication.

1. Click "Connect Wallet" in the top-right corner
2. You'll be redirected to Internet Identity
3. Choose an authentication method:
   - **Fingerprint/Touch ID** (recommended)
   - **Face ID**
   - **Security Key** (YubiKey, etc.)
   - **Password Recovery Phrase**
4. Approve the connection

### First Time Setup

If you're new to ICP:

1. Create an Internet Identity at [identity.ic0.app](https://identity.ic0.app)
2. Set up at least two authentication methods for backup
3. Save your recovery phrase in a secure location

## Portfolio Management

### Viewing Your Portfolio

After connecting, your portfolio dashboard shows:

- **Total Value**: Combined USD value of all assets
- **ICP Balance**: Your native ICP holdings
- **Token Holdings**: All ICRC-20 tokens you own
- **Liquidity Positions**: Active pool positions
- **PnL (Profit/Loss)**: Performance over 24h, 7d, and 30d

### Understanding PnL

- **Green (positive)**: Your portfolio has gained value
- **Red (negative)**: Your portfolio has lost value
- PnL is calculated in USD and percentage

### Portfolio Actions

**Refresh**: Click the refresh button to update balances
**Export**: Export portfolio data as JSON or CSV

## Swapping Tokens

### How to Swap

1. Navigate to the "Swap" tab
2. Select the **From** token (e.g., ICP)
3. Enter the amount you want to swap
4. Select the **To** token (e.g., USD*)
5. Review the swap details:
   - Exchange rate
   - Price impact
   - Minimum received
   - Network fee
6. Adjust **slippage tolerance** if needed (0.1%, 0.5%, 1%)
7. Click "Swap" to execute

### Understanding Swap Details

| Field | Description |
|-------|-------------|
| Rate | Current exchange rate between tokens |
| Price Impact | How much your trade affects the price |
| Minimum Received | Minimum amount you'll receive (based on slippage) |
| Slippage Tolerance | Maximum acceptable price change |
| Network Fee | ICP transaction cost (~0.0001 ICP) |

### Slippage Tips

- **0.1%**: For stable pairs with high liquidity
- **0.5%**: Default setting for most trades
- **1%+**: For volatile pairs or large trades
- Higher slippage = higher chance of transaction success but potentially worse rate

### Common Issues

**"Insufficient Balance"**: Make sure you have enough tokens + fees
**"Slippage Too High"**: Increase your slippage tolerance
**"Transaction Failed"**: Try again or contact support

## Liquidity Pools

### What are Liquidity Pools?

Liquidity pools are smart contracts that hold pairs of tokens. Users provide liquidity and earn fees from trades.

### Adding Liquidity

1. Go to the "Pools" tab
2. Find the pool you want to add to (or create a new one)
3. Click "Add Liquidity"
4. Enter the amount of both tokens
5. Review the pool details:
   - Your share percentage
   - Current APR
   - Total pool value
6. Click "Confirm" to add liquidity

### Removing Liquidity

1. Go to your Portfolio or the Pools tab
2. Find your liquidity position
3. Click "Remove Liquidity"
4. Enter the percentage to remove (25%, 50%, 75%, 100%)
5. Review the amounts you'll receive
6. Click "Confirm" to remove

### Impermanent Loss

**Impermanent loss** occurs when the price of tokens in a pool changes compared to holding them outside the pool.

**Example**:
- You provide 1 ICP ($12.50) and 125 USD* ($125)
- ICP price doubles to $25
- If held: $125 + $125 = $250
- In pool: Less due to arbitrage

**Mitigation**:
- Provide liquidity to stable pairs
- Monitor your positions
- Consider single-sided staking if available

### Pool Rewards

- **Trading Fees**: 0.3% of all trades in the pool
- **Yield Farming**: Additional tokens (when available)
- **APR Calculation**: Annualized return based on current rates

## Analytics and Insights

### Global Metrics

View ecosystem-wide statistics:
- Total Value Locked (TVL)
- 24h Trading Volume
- Active Users
- Total Transactions

### Pool Performance

Analyze individual pools:
- Liquidity depth
- Volume trends
- APR comparison
- Risk metrics

### Price Charts

View historical price data:
- 24h view
- 7d view
- 30d view
- All time

### Portfolio Analytics

Track your performance:
- Asset allocation
- Return over time
- Risk metrics
- Yield farming income

## Security Best Practices

### Internet Identity Security

1. **Enable multiple authentication methods**:
   - Biometric (preferred)
   - Security key
   - Recovery phrase

2. **Protect your recovery phrase**:
   - Write it down on paper
   - Store in a secure location
   - Never share it online

3. **Use a hardware security key** (optional but recommended):
   - YubiKey
   - Titan Security Key
   - Other FIDO2 keys

### Transaction Safety

1. **Always verify transaction details**:
   - Recipient address
   - Amount
   - Token type
   - Fees

2. **Be cautious of**:
   - Phishing websites (check the URL)
   - Unrealistic returns (if it's too good to be true...)
   - Requests to approve unlimited spending

3. **Use slippage protection**:
   - Never set slippage above 5% unless necessary
   - Higher slippage = more risk

### Smart Contract Risks

While ICP DeFi Hub undergoes security audits:
- Smart contracts can have bugs
- Only invest what you can afford to lose
- Diversify your positions

## FAQ

### General

**Q: What is ICP DeFi Hub?**
A: A comprehensive DeFi dashboard for the Internet Computer blockchain, allowing you to swap tokens, provide liquidity, and track your portfolio.

**Q: What blockchain is this on?**
A: Internet Computer (ICP), a layer-1 blockchain developed by DFINITY.

**Q: What are the transaction fees?**
A: ICP has some of the lowest fees in crypto - approximately 0.0001 ICP per transaction ($0.001).

### Wallet & Authentication

**Q: Do I need to create a new wallet?**
A: No! Use your existing Internet Identity. If you don't have one, it's free to create.

**Q: Is Internet Identity private?**
A: Yes. Internet Identity uses anonymous authentication - your identity is not linked to your real-world identity.

**Q: Can I use multiple wallets?**
A: Yes, you can connect multiple Internet Identities to view and manage different portfolios.

### Trading & Liquidity

**Q: What's the difference between a swap and adding liquidity?**
A:
- **Swap**: Exchange one token for another
- **Add Liquidity**: Deposit both tokens in a pair to earn trading fees

**Q: How is APR calculated?**
A: APR is based on the trading fees collected by the pool over the past 7 days, annualized.

**Q: Can I lose money providing liquidity?**
A: Yes, through impermanent loss. However, you'll still have ownership of the underlying tokens (minus the IL).

### Technical

**Q: What tokens are supported?**
A: All ICRC-20 tokens on ICP, including ICP, USD*, WICP, ICX, GYRO, KONG, and more.

**Q: How long do transactions take?**
A: ICP has 2-second finality, so most transactions complete in 2-3 seconds.

**Q: Is there a mobile app?**
A: Not yet, but the web app is mobile-optimized. A native app is on our roadmap.

## Getting Help

- **Documentation**: [docs.icp-defi-hub.com](https://docs.icp-defi-hub.com)
- **GitHub**: [github.com/lawrencezcl/ICP-DeFi-Hub](https://github.com/lawrencezcl/ICP-DeFi-Hub)
- **Discord**: [discord.gg/icp-defi-hub](https://discord.gg/icp-defi-hub)
- **Twitter**: [@icpdefihub](https://twitter.com/icpdefihub)

## Disclaimer

ICP DeFi Hub is a software platform and does not provide financial advice. Cryptocurrency investments carry risk. Please do your own research before investing.

---

*Last Updated: January 2025*
