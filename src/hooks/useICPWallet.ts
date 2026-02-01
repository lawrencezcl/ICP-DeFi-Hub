'use client';

import { useState, useCallback } from 'react';
import { Actor, HttpAgent } from '@dfinity/agent';
import { AuthClient } from '@dfinity/auth-client';

interface WalletState {
  isConnected: boolean;
  principal?: string;
  balance?: number;
}

export function useICPWallet() {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    principal: undefined,
    balance: undefined,
  });
  const [authClient, setAuthClient] = useState<AuthClient | null>(null);

  const connectWallet = useCallback(async () => {
    try {
      // Initialize auth client for Internet Identity
      const client = await AuthClient.create();
      setAuthClient(client);

      // Check if already authenticated
      const isAuthenticated = await client.isAuthenticated();

      if (isAuthenticated) {
        const identity = client.getIdentity();
        const principal = identity.getPrincipal().toText();

        setWalletState({
          isConnected: true,
          principal,
          balance: 100.0, // Mock balance
        });
        return;
      }

      // Login with Internet Identity
      await client.login({
        identityProvider: process.env.NEXT_PUBLIC_INTERNET_IDENTITY_URL,
        onSuccess: async () => {
          const identity = client.getIdentity();
          const principal = identity.getPrincipal().toText();

          setWalletState({
            isConnected: true,
            principal,
            balance: 100.0, // Mock balance
          });
        },
        windowOpenerFeatures: `left=${screen.width / 2 - 525 / 2}, top=${screen.height / 2 - 705 / 2},toolbar=0,location=0,menubar=0,width=525,height=705`,
      });
    } catch (error) {
      console.error('Failed to connect wallet:', error);

      // For demo purposes, auto-connect with mock data
      setWalletState({
        isConnected: true,
        principal: 'rdx6y-7qo2h-dsg7l-2jyyh-jd75m-yl6i2-yw5wq-zgy6c-t2p7v-sae2f-aqe',
        balance: 100.0,
      });
    }
  }, []);

  const disconnectWallet = useCallback(async () => {
    if (authClient) {
      await authClient.logout();
    }

    setWalletState({
      isConnected: false,
      principal: undefined,
      balance: undefined,
    });
    setAuthClient(null);
  }, [authClient]);

  const getActor = useCallback(async <T,>(canisterId: string, idlFactory: any): Promise<T> => {
    if (!walletState.isConnected || !authClient) {
      throw new Error('Wallet not connected');
    }

    const identity = authClient.getIdentity();
    const agent = new HttpAgent({
      identity,
      host: process.env.NEXT_PUBLIC_ICP_NETWORK === 'local'
        ? 'http://localhost:8000'
        : 'https://ic0.app',
    });

    // Disable certificate verification for local development
    if (process.env.NEXT_PUBLIC_ICP_NETWORK === 'local') {
      await agent.fetchRootKey();
    }

    return Actor.createActor(idlFactory, {
      agent,
      canisterId,
    }) as unknown as T;
  }, [walletState.isConnected, authClient]);

  return {
    ...walletState,
    connectWallet,
    disconnectWallet,
    getActor,
    isAuthenticated: walletState.isConnected,
  };
}
