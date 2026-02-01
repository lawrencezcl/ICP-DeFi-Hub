'use client';

import { useState } from 'react';
import { ArrowDownUp, Settings, AlertCircle } from 'lucide-react';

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

interface SwapInterfaceProps {
  pools: Pool[];
  tokens: Token[];
  principal?: string;
}

export default function SwapInterface({ pools, tokens, principal }: SwapInterfaceProps) {
  const [fromToken, setFromToken] = useState<string>('ICP');
  const [toToken, setToToken] = useState<string>('USD*');
  const [fromAmount, setFromAmount] = useState<string>('');
  const [toAmount, setToAmount] = useState<string>('');
  const [slippage, setSlippage] = useState<number>(0.5);
  const [swapping, setSwapping] = useState(false);

  const estimatedToAmount = fromAmount ? (parseFloat(fromAmount) * 1.02).toFixed(6) : '';
  const priceImpact = fromAmount ? (parseFloat(fromAmount) * 0.001).toFixed(4) : '0';
  const minimumReceived = estimatedToAmount ? (parseFloat(estimatedToAmount) * (1 - slippage / 100)).toFixed(6) : '';

  const handleSwap = async () => {
    if (!principal || !fromAmount) return;
    setSwapping(true);
    // Simulate swap
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSwapping(false);
    setFromAmount('');
    setToAmount('');
  };

  const swapTokens = () => {
    const temp = fromToken;
    setFromToken(toToken);
    setToToken(temp);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  return (
    <div className="glass rounded-2xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Swap Tokens</h2>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <Settings className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* From Token */}
      <div className="bg-white/5 rounded-xl p-4 mb-2">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm text-gray-400">From</label>
          <span className="text-sm text-gray-400">Balance: 100.0000</span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={fromAmount}
            onChange={(e) => setFromAmount(e.target.value)}
            placeholder="0.0"
            className="flex-1 bg-transparent text-2xl font-bold outline-none"
          />
          <button className="flex items-center gap-2 bg-icp-blue/20 hover:bg-icp-blue/30 px-4 py-2 rounded-lg transition-colors">
            <div className="w-6 h-6 bg-icp-blue rounded-full flex items-center justify-center text-xs font-bold">
              {fromToken.slice(0, 2)}
            </div>
            <span className="font-semibold">{fromToken}</span>
          </button>
        </div>
      </div>

      {/* Swap Button */}
      <div className="flex items-center justify-center -my-3 relative z-10">
        <button
          onClick={swapTokens}
          className="w-10 h-10 bg-icp-blue rounded-xl flex items-center justify-center hover:bg-icp-blue/80 transition-colors border-4 border-icp-dark"
        >
          <ArrowDownUp className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* To Token */}
      <div className="bg-white/5 rounded-xl p-4 mt-2">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm text-gray-400">To</label>
          <span className="text-sm text-gray-400">Balance: 0.0000</span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={toAmount || estimatedToAmount}
            readOnly
            placeholder="0.0"
            className="flex-1 bg-transparent text-2xl font-bold outline-none"
          />
          <button className="flex items-center gap-2 bg-icp-accent/20 hover:bg-icp-accent/30 px-4 py-2 rounded-lg transition-colors">
            <div className="w-6 h-6 bg-icp-accent rounded-full flex items-center justify-center text-xs font-bold text-icp-dark">
              {toToken.slice(0, 2)}
            </div>
            <span className="font-semibold">{toToken}</span>
          </button>
        </div>
      </div>

      {/* Swap Details */}
      {fromAmount && (
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center justify-between text-gray-400">
            <span>Rate</span>
            <span>1 {fromToken} = 1.02 {toToken}</span>
          </div>
          <div className="flex items-center justify-between text-gray-400">
            <span>Price Impact</span>
            <span className={parseFloat(priceImpact) > 1 ? 'text-yellow-500' : 'text-green-500'}>
              {priceImpact}%
            </span>
          </div>
          <div className="flex items-center justify-between text-gray-400">
            <span>Minimum received</span>
            <span>{minimumReceived} {toToken}</span>
          </div>
          <div className="flex items-center justify-between text-gray-400">
            <span>Slippage Tolerance</span>
            <span>{slippage}%</span>
          </div>
          <div className="flex items-center justify-between text-gray-400">
            <span>Network Fee</span>
            <span>~0.0001 ICP</span>
          </div>
        </div>
      )}

      {/* Warning */}
      {fromAmount && parseFloat(priceImpact) > 2 && (
        <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
          <p className="text-sm text-yellow-500">
            High price impact! Consider splitting your trade into smaller amounts.
          </p>
        </div>
      )}

      {/* Slippage Selection */}
      <div className="mt-4">
        <label className="text-sm text-gray-400 mb-2 block">Slippage Tolerance</label>
        <div className="flex gap-2">
          {[0.1, 0.5, 1].map((s) => (
            <button
              key={s}
              onClick={() => setSlippage(s)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                slippage === s
                  ? 'bg-icp-blue text-white'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {s}%
            </button>
          ))}
          <input
            type="number"
            value={slippage}
            onChange={(e) => setSlippage(parseFloat(e.target.value) || 0.5)}
            className="w-20 bg-white/5 rounded-lg px-3 py-2 text-sm text-center outline-none focus:ring-2 focus:ring-icp-blue"
          />
        </div>
      </div>

      {/* Swap Button */}
      <button
        onClick={handleSwap}
        disabled={!fromAmount || !principal || swapping}
        className={`w-full mt-6 py-4 rounded-xl font-bold text-lg transition-all ${
          !fromAmount || !principal || swapping
            ? 'bg-gray-600 cursor-not-allowed'
            : 'bg-gradient-to-r from-icp-blue to-icp-accent hover:opacity-90'
        }`}
      >
        {swapping ? 'Swapping...' : !principal ? 'Connect Wallet' : 'Swap'}
      </button>
    </div>
  );
}
