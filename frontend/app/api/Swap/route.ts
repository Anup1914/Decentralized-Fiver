import { authConfig } from "@/app/lib/auth";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import db from "@/app/db";
import { Connection, Keypair, VersionedTransaction } from "@solana/web3.js";

export async function POST(req: NextRequest) {
  const data: {
    quoteResponse: any;
  } = await req.json();

  const connection = new Connection("https://api.mainnet.solana.com");

  const session = await getServerSession(authConfig);
  if (!session?.user) {
    return NextResponse.json(
      {
        message: "You are not logged in",
      },
      {
        status: 401,
      },
    );
  }

  const solWallet = await db.solWallet.findFirst({
    where: {
      userId: session?.user.uid,
    },
  });

  if (!solWallet) {
    return NextResponse.json(
      {
        message: "Couldn't find associated solana wallet",
      },
      {
        status: 401,
      },
    );
  }
  //console.log(solWallet);

  const { swapTransaction } = await (
    await fetch("https://lite-api.jup.ag/swap/v1/swap", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        quoteResponse: data.quoteResponse,
        userPublicKey: solWallet.publicKey,

        wrapAndUnwrapSol: true,

        // Optional parameters for better transaction landing
        /*dynamicComputeUnitLimit: true,
            dynamicSlippage: true,
                        prioritizationFeeLamports: {
                priorityLevelWithMaxLamports: {
                    maxLamports: 1000000,
                    priorityLevel: "veryHigh"
                }
            }
            */
      }),
    })
  ).json();

  //console.log(swapTransaction);

  const swapTransactionBuf = Buffer.from(swapTransaction, "base64");
  var transaction = VersionedTransaction.deserialize(swapTransactionBuf);
  const privateKey = getPrivateKeyFromDb(solWallet.privateKey);
  // Sign the transaction with the user's wallet
  transaction.sign([privateKey]);

  const latestBlockHash = await connection.getLatestBlockhash();

  const rawTransaction = transaction.serialize();

  const txid = await connection.sendRawTransaction(rawTransaction, {
    maxRetries: 2,
    skipPreflight: true,
  });

  const confirmation = await connection.confirmTransaction(
    {
      blockhash: latestBlockHash.blockhash,
      lastValidBlockHeight: latestBlockHash.lastValidBlockHeight,
      signature: txid,
    },
    "finalized",
  );

  if (confirmation.value.err) {
    throw new Error(
      `Transaction failed: ${JSON.stringify(confirmation.value.err)}`,
    );
  } else console.log(`Transaction successful: https://solscan.io/tx/${txid}/`);

  return NextResponse.json(txid);
}

function getPrivateKeyFromDb(privateKey: string) {
  const arr = privateKey.split(",").map((x) => Number(x));
  const privateKeyUintArr = Uint8Array.from(arr);

  const keypair = Keypair.fromSecretKey(privateKeyUintArr);
  return keypair;
}
