import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Umbi Dev Test',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'demo-project-id',
  chains: [mainnet, sepolia],
  ssr: true,
});

export const signMessage = (address: string) => 
  `I'm address ${address} and I accept the Terms and Conditions.`;