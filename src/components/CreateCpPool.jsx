import {
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddressSync,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction, PublicKey } from "@solana/web3.js";
import { useState } from "react";

export function CreateCpPool({ token }) {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  async function createPool() {
    if (!wallet.publicKey || !token || !wallet.connected) {
      alert("Please connect wallet and create token first");
      return;
    }

    setLoading(true);

    try {
      console.log(" Creating Token ATA...");

      const userTokenAta = getAssociatedTokenAddressSync(
        token,
        wallet.publicKey,
        false,
        TOKEN_2022_PROGRAM_ID
      );

      const ataInfo = await connection.getAccountInfo(userTokenAta);
      if (ataInfo) {
        alert(
          ` Token ATA already exists: ${userTokenAta
            .toBase58()
            .slice(0, 12)}...`
        );
        return;
      }

      const { blockhash } = await connection.getLatestBlockhash("confirmed");

      const transaction = new Transaction().add(
        createAssociatedTokenAccountInstruction(
          wallet.publicKey,
          userTokenAta,
          wallet.publicKey,
          token
        )
      );

      transaction.recentBlockhash = blockhash;
      transaction.feePayer = wallet.publicKey;

      const signature = await wallet.sendTransaction(transaction, connection);

      console.log(" Success:", signature);
      alert(`Token ATA created!\n${userTokenAta.toBase58()}\nTx: ${signature}`);
    } catch (error) {
      console.error("Error:", error);

      alert(" Skipped (ATA may already exist or wallet busy)\nCheck console");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-card">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-black text-white bg-clip-text text-transparent mb-4 drop-shadow-lg">
          Liquidity Pool
        </h1>
        <div className="token-display mb-6">
          Token:{" "}
          <span className="font-bold text-purple-400">{token?.toBase58()}</span>
        </div>
      </div>

      <div className="text-sm text-gray-400 space-y-3 max-w-lg mx-auto text-center bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
        <p>• Creates Token funding account</p>
      </div>

      <button
        onClick={createPool}
        disabled={loading || !wallet.connected || !token}
        className="btn text-lg px-12 py-4 
                   hover:from-purple-500 hover:via-pink-500 hover:to-orange-500 shadow-2xl"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            Creating...!
          </span>
        ) : (
          "Create Pool"
        )}
      </button>
    </div>
  );
}
