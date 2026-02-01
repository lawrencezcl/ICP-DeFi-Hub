'use client';

import { Wallet, X, LayoutDashboard, ArrowUpDown, List, BarChart2 } from 'lucide-react';

interface DashboardHeaderProps {
  isConnected: boolean;
  principal?: string;
  balance?: number;
  onConnect: () => void;
  onDisconnect: () => void;
  activeTab: 'dashboard' | 'swap' | 'pools' | 'analytics';
  onTabChange: (tab: 'dashboard' | 'swap' | 'pools' | 'analytics') => void;
}

export default function DashboardHeader({
  isConnected,
  principal,
  balance,
  onConnect,
  onDisconnect,
  activeTab,
  onTabChange,
}: DashboardHeaderProps) {
  const formatAddress = (addr?: string) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <header className="glass sticky top-0 z-50 border-b border-white/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-icp-blue to-icp-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">DH</span>
            </div>
            <span className="font-bold text-lg hidden sm:block">ICP DeFi Hub</span>
          </div>

          {/* Navigation */}
          {isConnected && (
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => onTabChange('dashboard')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'dashboard'
                    ? 'bg-icp-blue/20 text-icp-blue'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={() => onTabChange('swap')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'swap'
                    ? 'bg-icp-blue/20 text-icp-blue'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <ArrowUpDown className="w-4 h-4" />
                Swap
              </button>
              <button
                onClick={() => onTabChange('pools')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'pools'
                    ? 'bg-icp-blue/20 text-icp-blue'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <List className="w-4 h-4" />
                Pools
              </button>
              <button
                onClick={() => onTabChange('analytics')}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  activeTab === 'analytics'
                    ? 'bg-icp-blue/20 text-icp-blue'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                Analytics
              </button>
            </nav>
          )}

          {/* Connect Button */}
          <div className="flex items-center gap-4">
            {isConnected ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm text-gray-400">Balance</p>
                  <p className="font-semibold">{balance?.toFixed(4)} ICP</p>
                </div>
                <div className="glass rounded-lg px-3 py-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm font-mono">{formatAddress(principal)}</span>
                  <button
                    onClick={onDisconnect}
                    className="ml-2 p-1 hover:bg-white/10 rounded transition-colors"
                    title="Disconnect"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="px-4 py-2 bg-gradient-to-r from-icp-blue to-icp-accent rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {isConnected && (
          <div className="md:hidden flex items-center gap-2 pb-3 overflow-x-auto">
            <button
              onClick={() => onTabChange('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${
                activeTab === 'dashboard'
                  ? 'bg-icp-blue/20 text-icp-blue'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => onTabChange('swap')}
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${
                activeTab === 'swap'
                  ? 'bg-icp-blue/20 text-icp-blue'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Swap
            </button>
            <button
              onClick={() => onTabChange('pools')}
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${
                activeTab === 'pools'
                  ? 'bg-icp-blue/20 text-icp-blue'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Pools
            </button>
            <button
              onClick={() => onTabChange('analytics')}
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'bg-icp-blue/20 text-icp-blue'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              Analytics
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
