# ICP DeFi Hub - API Documentation

## Overview

ICP DeFi Hub provides a comprehensive REST API for interacting with the DeFi platform. This document describes the available endpoints and their usage.

## Base URL

```
http://localhost:3000/api (development)
https://api.icp-defi-hub.com (production)
```

## Authentication

Most endpoints require authentication using ICP Internet Identity. Include the principal in the `Authorization` header:

```
Authorization: Bearer <principal>
```

## Endpoints

### Portfolio

#### Get User Portfolio

```http
GET /api/portfolio
```

**Response:**
```json
{
  "userId": "rdx6y-...",
  "icpBalance": 100.0,
  "tokens": [
    {"id": "USD*", "balance": 500.0, "valueUsd": 500.0},
    {"id": "ICX", "balance": 100.0, "valueUsd": 85.0}
  ],
  "liquidityPositions": [...],
  "totalValueUsd": 125000,
  "pnl24h": 2.34,
  "pnl7d": 8.76
}
```

#### Get Portfolio History

```http
GET /api/portfolio/history?days=30
```

### Pools

#### List All Pools

```http
GET /api/pools
```

**Response:**
```json
[
  {
    "id": 1,
    "token0": "ICP",
    "token1": "USD*",
    "reserve0": 10000000000000,
    "reserve1": 520000000000000,
    "totalLiquidity": 25000000000000000,
    "apr": 12.5,
    "volume24h": 5200000000000,
    "feeRate": 0.003
  }
]
```

#### Get Pool Details

```http
GET /api/pools/{poolId}
```

#### Find Best Swap Route

```http
POST /api/pools/find-route
```

**Body:**
```json
{
  "tokenIn": "ICP",
  "tokenOut": "USD*",
  "amountIn": 1000000000
}
```

### Swap

#### Execute Swap

```http
POST /api/swap
```

**Body:**
```json
{
  "poolId": 1,
  "tokenIn": "ICP",
  "amountIn": 1000000000,
  "amountOutMinimum": 95000000000,
  "slippage": 0.5
}
```

### Liquidity

#### Add Liquidity

```http
POST /api/liquidity/add
```

**Body:**
```json
{
  "poolId": 1,
  "amount0": 1000000000,
  "amount1": 50000000000
}
```

#### Remove Liquidity

```http
POST /api/liquidity/remove
```

**Body:**
```json
{
  "poolId": 1,
  "liquidityAmount": 500000000000
}
```

### Analytics

#### Get Global Analytics

```http
GET /api/analytics
```

**Response:**
```json
{
  "totalVolume24h": 14250000000000,
  "totalLiquidity": 72900000000000000,
  "activeUsers24h": 342,
  "totalTransactions": 15234,
  "tvl": 72900000
}
```

#### Get Yield Opportunities

```http
GET /api/analytics/yields?minApr=10
```

### Tokens

#### List Supported Tokens

```http
GET /api/tokens
```

**Response:**
```json
[
  {
    "id": "ICP",
    "symbol": "ICP",
    "name": "Internet Computer",
    "decimals": 8,
    "totalSupply": 50000000000000000,
    "icon": "/icp.png"
  }
]
```

#### Get Token Price

```http
GET /api/tokens/{tokenId}/price
```

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Insufficient balance for this transaction",
    "details": {}
  }
}
```

### Error Codes

| Code | Description |
|------|-------------|
| INSUFFICIENT_BALANCE | Not enough tokens to complete transaction |
| INSUFFICIENT_LIQUIDITY | Pool doesn't have enough liquidity |
| INVALID_POOL | Pool not found |
| SLIPPAGE_TOO_HIGH | Price impact exceeds slippage tolerance |
| UNAUTHORIZED | Invalid or missing authentication |
| TRANSACTION_FAILED | Transaction execution failed |
| RATE_LIMIT_EXCEEDED | Too many requests |

## Rate Limits

- **Unauthenticated**: 100 requests/hour
- **Authenticated**: 1000 requests/hour
- **Premium**: 10000 requests/hour

## WebSocket

Real-time updates are available via WebSocket:

```
wss://api.icp-defi-hub.com/ws
```

### Subscription Topics

- `pool:{poolId}` - Pool updates
- `portfolio:{principal}` - Portfolio updates
- `prices` - All price updates
- `transactions` - Mempool updates

### WebSocket Message Format

```json
{
  "type": "subscribe",
  "topic": "pool:1"
}
```

## SDK Examples

### JavaScript/TypeScript

```typescript
import { DeFiHubClient } from '@icp-defi-hub/sdk';

const client = new DeFiHubClient({
  apiUrl: 'https://api.icp-defi-hub.com',
  principal: 'rdx6y-...'
});

// Get portfolio
const portfolio = await client.getPortfolio();
console.log(portfolio.totalValueUsd);

// Execute swap
const result = await client.swap({
  poolId: 1,
  tokenIn: 'ICP',
  amountIn: 1000000000,
  slippage: 0.5
});
```

### Python

```python
from icp_defi_hub import DeFiHubClient

client = DeFiHubClient(
    api_url='https://api.icp-defi-hub.com',
    principal='rdx6y-...'
)

# Get portfolio
portfolio = client.get_portfolio()
print(portfolio.total_value_usd)

# Execute swap
result = client.swap(
    pool_id=1,
    token_in='ICP',
    amount_in=1000000000,
    slippage=0.5
)
```

## Canister Candid Interface

### defi_hub.mo

```motoko
// Get pool information
getPoolInfo(poolId : PoolId) : async (Pool) query;

// Get all pools
getAllPools() : async ([Pool]) query;

// Add liquidity
addLiquidity(poolId, amount0, amount1) : async (LiquidityAmount);

// Remove liquidity
removeLiquidity(poolId, liquidityAmount) : async (amount0, amount1);

// Execute swap
swap(poolId, tokenIn, amountIn, amountOutMinimum) : async (amountOut);

// Get user portfolio
getUserPortfolio(principal) : async (Portfolio) query;
```

## Development

### Running Locally

```bash
# Start dfx
dfx start --background

# Deploy canisters
dfx deploy

# Start API server
uvicorn api.main:app --reload
```

### Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage
```
