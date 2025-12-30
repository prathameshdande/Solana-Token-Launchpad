import {
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddressSync,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";

export function MintToken({ mintAddress, onDone }) {
  const wallet = useWallet();
  const { connection } = useConnection();

  async function mint() {
    const associatedToken = getAssociatedTokenAddressSync(
      mintAddress,
      wallet.publicKey,
      false,
      TOKEN_2022_PROGRAM_ID
    );

    const transaction = new Transaction().add(
      createAssociatedTokenAccountInstruction(
        wallet.publicKey,
        associatedToken,
        wallet.publicKey,
        mintAddress,
        TOKEN_2022_PROGRAM_ID
      )
    );

    await wallet.sendTransaction(transaction, connection);
    onDone();
  }

  return (
    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col gap-5">
      <div className="text-center">
        <h1 className="text-2xl font-semibold mb-2">Mint Tokens</h1>
        <p className="text-xs text-slate-400 break-all">
          {mintAddress?.toBase58()}
        </p>
      </div>

      <input className="inputText" type="number" placeholder="Amount to mint" />

      <button onClick={mint} disabled={!wallet.connected} className="btn">
        Mint Tokens
      </button>

      <div className="text-xs text-slate-500 text-center">
        Tokens will be minted to your wallet
      </div>
    </div>
  );
}
