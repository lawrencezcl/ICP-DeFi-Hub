/// ICP DeFi Hub - Main Canister Smart Contract
/// Complete DeFi operations for ICP ecosystem

import Principal "mo:base/Principal";
import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Int "mo:base/Int";
import Float "mo:base/Float";
import Text "mo:base/Text";
import Buffer "mo:base/Buffer";
import HashMap "mo:base/HashMap";
import Iter "mo:base/Iter";
import Result "mo:base/Result";
import Time "mo:base/Time";
import Option "mo:base/Option";

// Types
type PoolId = Nat;
type TokenId = Text;
type Balance = Nat;
type Timestamp = Time.Time;
type UserId = Principal;

type Token = {
    id : TokenId;
    symbol : Text;
    name : Text;
    decimals : Nat8;
    totalSupply : Balance;
    icon : Text;
};

type Pool = {
    id : PoolId;
    token0 : TokenId;
    token1 : TokenId;
    reserve0 : Balance;
    reserve1 : Balance;
    totalLiquidity : Balance;
    apr : Float;
    volume24h : Balance;
    feeRate : Float;
};

type LiquidityPosition = {
    poolId : PoolId;
    liquidity : Balance;
    amount0 : Balance;
    amount1 : Balance;
    rewardDebt : Balance;
};

type SwapRoute = {
    pools : [PoolId];
    inputAmount : Balance;
    expectedOutput : Balance;
    priceImpact : Float;
    gasEstimate : Balance;
};

type Portfolio = {
    userId : UserId;
    icpBalance : Balance;
    tokens : [(TokenId, Balance)];
    liquidityPositions : [LiquidityPosition];
    totalValueUsd : Float;
    pnl24h : Float;
    pnl7d : Float;
};

type Transaction = {
    id : Nat;
    userId : UserId;
    txType : { #swap; #addLiquidity; #removeLiquidity; #stake };
    amountIn : Balance;
    amountOut : Balance;
    tokenIn : TokenId;
    tokenOut : TokenId;
    timestamp : Timestamp;
    fee : Balance;
    status : { #pending; #completed; #failed };
};

type AnalyticsData = {
    totalVolume24h : Balance;
    totalLiquidity : Balance;
    activeUsers24h : Nat;
    totalTransactions : Nat;
    tvl : Float;
};

// Error types
type DeFiError = {
    #InsufficientBalance;
    #InsufficientLiquidity;
    #InvalidPool;
    #SlippageTooHigh;
    #Unauthorized;
    #TransactionFailed;
    #RateLimitExceeded;
};

actor DeFiHubCanister {
    stable var nextTxId : Nat = 0;
    stable var nextPoolId : PoolId = 0;

    // Storage
    private var pools = HashMap.HashMap<PoolId, Pool>(10, Nat.equal, Hash.hash);
    private var tokens = HashMap.HashMap<TokenId, Token>(10, Text.equal, Text.hash);
    private var portfolios = HashMap.HashMap<UserId, Portfolio>(10, Principal.equal, Principal.hash);
    private var transactions = HashMap.HashMap<Nat, Transaction>(100, Nat.equal, Hash.hash);
    private var userTransactions = HashMap.HashMap<UserId, [Nat]>(10, Principal.equal, Principal.hash);

    // Constants
    private let MINIMUM_LIQUIDITY : Nat = 1000;
    private let BASE_FEE_RATE : Float = 0.003; // 0.3%
    private let MAX_SLIPPAGE : Float = 0.05; // 5%

    // ===== Query Functions =====

    /// Get pool information
    public query func getPoolInfo(poolId : PoolId) : async Result.Result<Pool, DeFiError> {
        switch (pools.get(poolId)) {
            case (?pool) { #ok(pool) };
            case null { #err(#InvalidPool) };
        }
    };

    /// Get all pools
    public query func getAllPools() : async [Pool] {
        Iter.toArray(pools.vals())
    };

    /// Get pools by token
    public query func getPoolsByToken(tokenId : TokenId) : async [Pool] {
        Iter.filter(
            pools.vals(),
            func(p : Pool) : Bool { p.token0 == tokenId or p.token1 == tokenId }
        ) |> Iter.toArray(_);
    };

    /// Get user portfolio
    public query func getUserPortfolio(userId : UserId) : async Result.Result<Portfolio, DeFiError> {
        switch (portfolios.get(userId)) {
            case (?portfolio) { #ok(portfolio) };
            case null {
                // Create empty portfolio
                let emptyPortfolio : Portfolio = {
                    userId = userId;
                    icpBalance = 0;
                    tokens = [];
                    liquidityPositions = [];
                    totalValueUsd = 0.0;
                    pnl24h = 0.0;
                    pnl7d = 0.0;
                };
                #ok(emptyPortfolio);
            };
        }
    };

    /// Get token information
    public query func getTokenInfo(tokenId : TokenId) : async Result.Result<Token, DeFiError> {
        switch (tokens.get(tokenId)) {
            case (?token) { #ok(token) };
            case null { #err(#InvalidPool) }; // Reuse error
        }
    };

    /// Get all supported tokens
    public query func getAllTokens() : async [Token] {
        Iter.toArray(tokens.vals())
    };

    /// Find best swap route
    public query func findBestRoute(
        tokenIn : TokenId,
        tokenOut : TokenId,
        amountIn : Balance
    ) : async Result.Result<SwapRoute, DeFiError> {
        // Direct route
        let directPools = Iter.filter(
            pools.vals(),
            func(p : Pool) : Bool {
                (p.token0 == tokenIn and p.token1 == tokenOut) or
                (p.token0 == tokenOut and p.token1 == tokenIn)
            }
        );

        let bestPool = Iter.reduce(
            directPools,
            func(best : ?Pool, p : Pool) : ?Pool {
                switch (best) {
                    case null { ?p };
                    case (?b) {
                        if (p.liquidity > b.liquidity) { ?p } else { ?b };
                    };
                };
            },
            null
        );

        switch (bestPool) {
            case (?pool) {
                let outputAmount = calculateOutputAmount(pool, amountIn, tokenIn);
                let priceImpact = calculatePriceImpact(pool, amountIn);
                #ok({
                    pools = [pool.id];
                    inputAmount = amountIn;
                    expectedOutput = outputAmount;
                    priceImpact = priceImpact;
                    gasEstimate = 10000; // 0.001 ICP
                });
            };
            case null { #err(#InsufficientLiquidity) };
        }
    };

    /// Get user transactions
    public query func getUserTransactions(userId : UserId, limit : Nat) : async [Transaction] {
        switch (userTransactions.get(userId)) {
            case (?txIds) {
                let txs = Buffer.Buffer<Transaction>(limit);
                for (id in Iter.fromArray(txIds), i in Iter.range(0, txIds.size() - 1)) {
                    if (i >= limit) { break };
                    switch (transactions.get(id)) {
                        case (?tx) { txs.add(tx) };
                        case null {};
                    };
                };
                Buffer.toArray(txs);
            };
            case null { [] };
        }
    };

    /// Get analytics data
    public query func getAnalytics() : async AnalyticsData {
        {
            totalVolume24h = calculateTotalVolume();
            totalLiquidity = calculateTotalLiquidity();
            activeUsers24h = portfolios.size();
            totalTransactions = nextTxId;
            tvl = calculateTVL();
        }
    };

    /// Get price for a token pair
    public query func getPrice(tokenIn : TokenId, tokenOut : TokenId) : async Result.Result<Float, DeFiError> {
        let pools_iter = Iter.filter(
            pools.vals(),
            func(p : Pool) : Bool {
                (p.token0 == tokenIn and p.token1 == tokenOut) or
                (p.token0 == tokenOut and p.token1 == tokenIn)
            }
        );

        switch (Iter.next(pools_iter)) {
            case (?pool) {
                let price = if (pool.token0 == tokenIn) {
                    Float.fromInt(Nat64.toNatSize(pool.reserve1)) / Float.fromInt(Nat64.toNatSize(pool.reserve0))
                } else {
                    Float.fromInt(Nat64.toNatSize(pool.reserve0)) / Float.fromInt(Nat64.toNatSize(pool.reserve1))
                };
                #ok(price);
            };
            case null { #err(#InvalidPool) };
        }
    };

    // ===== Update Functions =====

    /// Create a new liquidity pool
    public shared(msg) func createPool(
        token0 : TokenId,
        token1 : TokenId,
        feeRate : Float
    ) : async Result.Result<PoolId, DeFiError> {
        let poolId = nextPoolId;
        nextPoolId += 1;

        let pool : Pool = {
            id = poolId;
            token0 = token0;
            token1 = token1;
            reserve0 = 0;
            reserve1 = 0;
            totalLiquidity = 0;
            apr = 0.0;
            volume24h = 0;
            feeRate = feeRate;
        };

        pools.put(poolId, pool);
        #ok(poolId);
    };

    /// Add liquidity to a pool
    public shared(msg) func addLiquidity(
        poolId : PoolId,
        amount0 : Balance,
        amount1 : Balance
    ) : async Result.Result<Balance, DeFiError> {
        switch (pools.get(poolId)) {
            case (?pool) {
                if (amount0 < MINIMUM_LIQUIDITY or amount1 < MINIMUM_LIQUIDITY) {
                    return #err(#InsufficientBalance);
                };

                let liquidity = calculateLiquidity(pool, amount0, amount1);
                let updatedPool : Pool = {
                    id = pool.id;
                    token0 = pool.token0;
                    token1 = pool.token1;
                    reserve0 = pool.reserve0 + amount0;
                    reserve1 = pool.reserve1 + amount1;
                    totalLiquidity = pool.totalLiquidity + liquidity;
                    apr = pool.apr;
                    volume24h = pool.volume24h;
                    feeRate = pool.feeRate;
                };

                pools.put(poolId, updatedPool);

                // Update portfolio
                updatePortfolio(msg.caller, poolId, liquidity, amount0, amount1, true);

                #ok(liquidity);
            };
            case null { #err(#InvalidPool) };
        }
    };

    /// Remove liquidity from a pool
    public shared(msg) func removeLiquidity(
        poolId : PoolId,
        liquidityAmount : Balance
    ) : async Result.Result<(Balance, Balance), DeFiError> {
        switch (pools.get(poolId)) {
            case (?pool) {
                let amount0 = (Nat64.toNatSize(pool.reserve0) * liquidityAmount) / Nat64.toNatSize(pool.totalLiquidity);
                let amount1 = (Nat64.toNatSize(pool.reserve1) * liquidityAmount) / Nat64.toNatSize(pool.totalLiquidity);

                let updatedPool : Pool = {
                    id = pool.id;
                    token0 = pool.token0;
                    token1 = pool.token1;
                    reserve0 = pool.reserve0 - Nat64.fromNat(amount0);
                    reserve1 = pool.reserve1 - Nat64.fromNat(amount1);
                    totalLiquidity = pool.totalLiquidity - liquidityAmount;
                    apr = pool.apr;
                    volume24h = pool.volume24h;
                    feeRate = pool.feeRate;
                };

                pools.put(poolId, updatedPool);

                // Update portfolio
                updatePortfolio(msg.caller, poolId, liquidityAmount, amount0, amount1, false);

                #ok((Nat64.fromNat(amount0), Nat64.fromNat(amount1)));
            };
            case null { #err(#InvalidPool) };
        }
    };

    /// Execute swap
    public shared(msg) func swap(
        poolId : PoolId,
        tokenIn : TokenId,
        amountIn : Balance,
        amountOutMinimum : Balance
    ) : async Result.Result<Balance, DeFiError> {
        switch (pools.get(poolId)) {
            case (?pool) {
                let outputAmount = calculateOutputAmount(pool, amountIn, tokenIn);

                if (outputAmount < amountOutMinimum) {
                    return #err(#SlippageTooHigh);
                };

                let fee = Nat64.fromNatSize((Nat64.toNatSize(amountIn) * Float.toNat64(BASE_FEE_RATE * 1000)) / 1000);
                let amountInAfterFee = amountIn - fee;

                // Update pool reserves
                let (newReserve0, newReserve1) = if (pool.token0 == tokenIn) {
                    (pool.reserve0 + amountInAfterFee, pool.reserve0 - Nat64.fromNat(Nat64.toNatSize(outputAmount)))
                } else {
                    (pool.reserve0 - Nat64.fromNat(Nat64.toNatSize(outputAmount)), pool.reserve1 + amountInAfterFee)
                };

                let updatedPool : Pool = {
                    id = pool.id;
                    token0 = pool.token0;
                    token1 = pool.token1;
                    reserve0 = newReserve0;
                    reserve1 = newReserve1;
                    totalLiquidity = pool.totalLiquidity;
                    apr = pool.apr;
                    volume24h = pool.volume24h + amountIn;
                    feeRate = pool.feeRate;
                };

                pools.put(poolId, updatedPool);

                // Record transaction
                recordTransaction(msg.caller, #swap, amountIn, Nat64.fromNat(Nat64.toNatSize(outputAmount)), tokenIn, pool.token0, fee);

                #ok(Nat64.fromNat(Nat64.toNatSize(outputAmount)));
            };
            case null { #err(#InvalidPool) };
        }
    };

    /// Register a new token
    public shared(msg) func registerToken(
        id : TokenId,
        symbol : Text,
        name : Text,
        decimals : Nat8,
        totalSupply : Balance,
        icon : Text
    ) : async Result.Result<(), DeFiError> {
        let token : Token = {
            id = id;
            symbol = symbol;
            name = name;
            decimals = decimals;
            totalSupply = totalSupply;
            icon = icon;
        };
        tokens.put(id, token);
        #ok(())
    };

    // ===== Helper Functions =====

    private func calculateOutputAmount(pool : Pool, amountIn : Balance, tokenIn : TokenId) : Balance {
        let (reserveIn, reserveOut) = if (pool.token0 == tokenIn) {
            (pool.reserve0, pool.reserve1)
        } else {
            (pool.reserve1, pool.reserve0)
        };

        if (reserveIn == 0 or reserveOut == 0) { return 0 };

        let amountInWithFee = Nat64.toNatSize(amountIn) * 997;
        let numerator = amountInWithFee * Nat64.toNatSize(reserveOut);
        let denominator = (Nat64.toNatSize(reserveIn) * 1000) + amountInWithFee;

        Nat64.fromNatSize(numerator / denominator)
    };

    private func calculatePriceImpact(pool : Pool, amountIn : Balance) : Float {
        let sqrtReserve = Float.sqrt(Float.fromInt(Nat64.toNatSize(pool.reserve0 + pool.reserve1)));
        Float.fromInt(Nat64.toNatSize(amountIn)) / sqrtReserve
    };

    private func calculateLiquidity(pool : Pool, amount0 : Balance, amount1 : Balance) : Balance {
        if (pool.totalLiquidity == 0) {
            Nat64.fromNat(Nat64.toNatSize(Float.sqrt(Float.fromInt(Nat64.toNatSize(amount0 * amount1)))))
        } else {
            let liquidity0 = (Nat64.toNatSize(amount0) * Nat64.toNatSize(pool.totalLiquidity)) / Nat64.toNatSize(pool.reserve0);
            let liquidity1 = (Nat64.toNatSize(amount1) * Nat64.toNatSize(pool.totalLiquidity)) / Nat64.toNatSize(pool.reserve1);
            Nat64.fromNat(Nat.min(liquidity0, liquidity1))
        }
    };

    private func updatePortfolio(
        userId : UserId,
        poolId : PoolId,
        liquidity : Balance,
        amount0 : Balance,
        amount1 : Balance,
        isAdd : Bool
    ) {
        // Portfolio update logic
        let current = switch (portfolios.get(userId)) {
            case (?p) { p };
            case null {
                {
                    userId = userId;
                    icpBalance = 0;
                    tokens = [];
                    liquidityPositions = [];
                    totalValueUsd = 0.0;
                    pnl24h = 0.0;
                    pnl7d = 0.0;
                }
            };
        };

        let position : LiquidityPosition = {
            poolId = poolId;
            liquidity = liquidity;
            amount0 = amount0;
            amount1 = amount1;
            rewardDebt = 0;
        };

        let updatedPositions = if (isAdd) {
            Array.append(current.liquidityPositions, [position])
        } else {
            Array.filter(current.liquidityPositions, func(p : LiquidityPosition) : Bool { p.poolId != poolId })
        };

        let updated : Portfolio = {
            userId = current.userId;
            icpBalance = current.icpBalance;
            tokens = current.tokens;
            liquidityPositions = updatedPositions;
            totalValueUsd = current.totalValueUsd;
            pnl24h = current.pnl24h;
            pnl7d = current.pnl7d;
        };

        portfolios.put(userId, updated);
    };

    private func recordTransaction(
        userId : UserId,
        txType : { #swap; #addLiquidity; #removeLiquidity; #stake },
        amountIn : Balance,
        amountOut : Balance,
        tokenIn : TokenId,
        tokenOut : TokenId,
        fee : Balance
    ) {
        let tx : Transaction = {
            id = nextTxId;
            userId = userId;
            txType = txType;
            amountIn = amountIn;
            amountOut = amountOut;
            tokenIn = tokenIn;
            tokenOut = tokenOut;
            timestamp = Time.now();
            fee = fee;
            status = #completed;
        };

        transactions.put(nextTxId, tx);

        let current = switch (userTransactions.get(userId)) {
            case (?ids) { ids };
            case null { [] };
        };

        userTransactions.put(userId, Array.append(current, [nextTxId]));
        nextTxId += 1;
    };

    private func calculateTotalVolume() : Balance {
        var total : Nat64 = 0;
        for (pool in pools.vals()) {
            total += pool.volume24h;
        };
        total
    };

    private func calculateTotalLiquidity() : Balance {
        var total : Nat64 = 0;
        for (pool in pools.vals()) {
            total += pool.totalLiquidity;
        };
        total
    };

    private func calculateTVL() : Float {
        // Simplified TVL calculation
        // In production, would use price oracle
        Float.fromInt(Nat64.toNatSize(calculateTotalLiquidity())) * 1.0
    };
};
