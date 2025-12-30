import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import {
  WalletDisconnectButton,
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import { useState } from "react";
import { TokenLaunchpad } from "./components/CreateToken.jsx";
import { MintToken } from "./components/MintToken.jsx";
import { CreateCpPool } from "./components/CreateCpPool.jsx";
import "@solana/wallet-adapter-react-ui/styles.css";

function App() {
  const [token, setToken] = useState(null);
  const [mintDone, setMintDone] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <ConnectionProvider endpoint="https://solana-devnet.g.alchemy.com/v2/JNeLKNb2mYVIV2hKwFHMK">
        <WalletProvider wallets={[]} autoConnect>
          <WalletModalProvider>
            <header className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
              <h1 className="text-lg font-bold">Solana Token App</h1>

              <div className="flex gap-4">
                <WalletMultiButton />
                <WalletDisconnectButton />
              </div>
            </header>

            <main className="max-w-3xl mx-auto py-12 flex flex-col gap-12 items-center">
              {token && (
                <div className="w-full rounded-xl bg-slate-900 border border-slate-800 p-4 text-center">
                  <p className="text-sm text-slate-400 mb-2">
                    Token Mint Address
                  </p>
                  <code className="text-xs break-all text-slate-200">
                    {token.toBase58()}
                  </code>
                </div>
              )}

              <TokenLaunchpad onTokenCreate={setToken} />

              {token && !mintDone && (
                <MintToken
                  mintAddress={token}
                  onDone={() => setMintDone(true)}
                />
              )}

              {token && mintDone && <CreateCpPool token={token} />}
            </main>
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </div>
  );
}

export default App;
