import {
  createInitializeMint2Instruction,
  getMinimumBalanceForRentExemptMint,
  MINT_SIZE,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, SystemProgram, Transaction } from "@solana/web3.js";

export function TokenLaunchpad({ onTokenCreate }) {
  const { connection } = useConnection();
  const wallet = useWallet();

  async function createToken() {
    const mintKeypair = Keypair.generate();
    const lamports = await getMinimumBalanceForRentExemptMint(connection);

    const transaction = new Transaction().add(
      SystemProgram.createAccount({
        fromPubkey: wallet.publicKey,
        newAccountPubkey: mintKeypair.publicKey,
        space: MINT_SIZE,
        lamports,
        programId: TOKEN_2022_PROGRAM_ID,
      }),
      createInitializeMint2Instruction(
        mintKeypair.publicKey,
        9,
        wallet.publicKey,
        wallet.publicKey,
        TOKEN_2022_PROGRAM_ID
      )
    );

    transaction.feePayer = wallet.publicKey;
    transaction.recentBlockhash = (
      await connection.getLatestBlockhash()
    ).blockhash;
    transaction.partialSign(mintKeypair);

    await wallet.sendTransaction(transaction, connection);
    onTokenCreate(mintKeypair.publicKey);
  }

  return (
    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col gap-5">
      <div className="text-center">
        <h1 className="text-2xl font-semibold mb-2">Token Launchpad</h1>
        
      </div>

      <input className="inputText" type="text" placeholder="Token Name" />
      <input className="inputText" type="text" placeholder="Symbol" />
      <input className="inputText" type="url" placeholder="Image URL" />
      <input className="inputText" type="number" placeholder="Total Supply" />

      <button
        onClick={createToken}
        disabled={!wallet.connected}
        className="btn"
      >
        Create Token
      </button>
    </div>
  );
}
