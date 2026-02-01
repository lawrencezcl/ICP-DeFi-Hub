'use client';

import { useState, useEffect } from 'react';
import { Wallet, TrendingUp, Zap, Shield, DollarSign, Activity, ArrowUpDown, BarChart3 } from 'lucide-react';
import DashboardHeader from '@/components/DashboardHeader';
import PortfolioCard from '@/components/PortfolioCard';
import PoolCard from '@/components/PoolCard';
import SwapInterface from '@/components/SwapInterface';
import AnalyticsChart from '@/components/AnalyticsChart';
import { useICPWallet } from '@/hooks/useICPWallet';
import { useDeFiData } from '@/hooks/useDeFiData';

export default function HomePage() {
  const { isConnected, principal, balance, connectWallet, disconnectWallet } = useICPWallet();
  const { pools, tokens, analytics, userPortfolio, loading } = useDeFiData(principal);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'swap' | 'pools' | 'analytics'>('dashboard');

  return (
    <main className="min-h-screen">
      {/* Header */}
      <DashboardHeader
        isConnected={isConnected}
        principal={principal}
        balance={balance}
        onConnect={connectWallet}
        onDisconnect={disconnectWallet}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-icp-blue/20 to-icp-accent/20 animate-gradient-x" />
        <div className="container mx-auto px-4 py-16 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-icp-blue/20 px-4 py-2 rounded-full mb-6">
              <Zap className="w-4 h-4 text-icp-accent" />
              <span className="text-sm text-icp-accent">Powered by Internet Computer</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">ICP DeFi Hub</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Complete DeFi Dashboard for Internet Computer Ecosystem
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button
                onClick={() => isConnected ? setActiveTab('swap') : connectWallet()}
                className="px-8 py-3 bg-gradient-to-r from-icp-blue to-icp-accent rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                {isConnected ? 'Start Trading' : 'Connect Wallet'}
              </button>
              <button
                onClick={() => setActiveTab('pools')}
                className="px-8 py-3 glass rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Explore Pools
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass rounded-xl p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 bg-icp-blue/20 rounded-lg flex items-center justify-center mb-4">
              <Wallet className="w-6 h-6 text-icp-blue" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Multi-Wallet Support</h3>
            <p className="text-gray-400 text-sm">Connect and manage multiple ICP wallets with Internet Identity</p>
          </div>
          <div className="glass rounded-xl p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 bg-icp-accent/20 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-icp-accent" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Portfolio Analytics</h3>
            <p className="text-gray-400 text-sm">Real-time balance tracking and PnL calculations</p>
          </div>
          <div className="glass rounded-xl p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 bg-icp-purple/20 rounded-lg flex items-center justify-center mb-4">
              <ArrowUpDown className="w-6 h-6 text-icp-purple" />
            </div>
            <h3 className="text-lg font-semibold mb-2">DEX Aggregation</h3>
            <p className="text-gray-400 text-sm">Find best swap rates across all ICRC-2 pools</p>
          </div>
          <div className="glass rounded-xl p-6 hover:scale-105 transition-transform">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Secure & Private</h3>
            <p className="text-gray-400 text-sm">Anonymous authentication with Chain Key Tx</p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      {isConnected && (
        <section className="container mx-auto px-4 py-8">
          {/* Dashboard Overview */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className="glass rounded-xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Total Value</span>
                    <DollarSign className="w-4 h-4 text-icp-accent" />
                  </div>
                  <p className="text-2xl font-bold">${userPortfolio?.totalValueUsd?.toFixed(2) || '0.00'}</p>
                </div>
                <div className="glass rounded-xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">24h PnL</span>
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  </div>
                  <p className={`text-2xl font-bold ${(userPortfolio?.pnl24h || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {(userPortfolio?.pnl24h || 0) >= 0 ? '+' : ''}{(userPortfolio?.pnl24h || 0).toFixed(2)}%
                  </p>
                </div>
                <div className="glass rounded-xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">ICP Balance</span>
                    <Activity className="w-4 h-4 text-icp-blue" />
                  </div>
                  <p className="text-2xl font-bold">{(balance || 0).toFixed(4)} ICP</p>
                </div>
                <div className="glass rounded-xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Active Pools</span>
                    <BarChart3 className="w-4 h-4 text-icp-purple" />
                  </div>
                  <p className="text-2xl font-bold">{analytics?.totalLiquidity || 0}</p>
                </div>
              </div>

              {/* Portfolio & Pools */}
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="glass rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-4">Your Portfolio</h2>
                  <PortfolioCard portfolio={userPortfolio} />
                </div>
                <div className="glass rounded-xl p-6">
                  <h2 className="text-xl font-semibold mb-4">Top Pools</h2>
                  <div className="space-y-4">
                    {pools.slice(0, 4).map((pool) => (
                      <PoolCard key={pool.id} pool={pool} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Swap Interface */}
          {activeTab === 'swap' && (
            <div className="max-w-2xl mx-auto">
              <SwapInterface pools={pools} tokens={tokens} principal={principal} />
            </div>
          )}

          {/* Pools List */}
          {activeTab === 'pools' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">All Pools</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pools.map((pool) => (
                  <PoolCard key={pool.id} pool={pool} />
                ))}
              </div>
            </div>
          )}

          {/* Analytics */}
          {activeTab === 'analytics' && (
            <div className="glass rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-6">Analytics</h2>
              <AnalyticsChart analytics={analytics} />
            </div>
          )}
        </section>
      )}

      {/* CTA Section */}
      {!isConnected && (
        <section className="container mx-auto px-4 py-16">
          <div className="glass rounded-2xl p-8 md:p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Explore ICP DeFi?
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              Connect your wallet to access portfolio tracking, swap tokens, add liquidity,
              and monitor the entire ICP DeFi ecosystem.
            </p>
            <button
              onClick={connectWallet}
              className="px-8 py-3 bg-gradient-to-r from-icp-blue to-icp-accent rounded-lg font-semibold hover:opacity-90 transition-opacity pulse-glow"
            >
              Connect with Internet Identity
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
