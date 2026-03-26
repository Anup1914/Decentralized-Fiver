import { NextRequest, NextResponse } from "next/server";
import {
  getAccount,
  getAssociatedTokenAddress,
  getMint,
} from "@solana/spl-token";
import { getSupportedTokens, connection } from "@/app/lib/constants";
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const address = searchParams.get("address") as unknown as string;
  const supportedTokens = await getSupportedTokens();
  const balances = await Promise.all(
    supportedTokens.map((token) => {
      getAccountBalance(token, address);
    }),
  );

  const tokens = supportedTokens.map((token, index) => ({
    ...token,
    balance: Number(balances[index]) || 0,
    usdBalance: (Number(token.price) * Number(balances[index])) | 0,
  }));

  return NextResponse.json({
    tokens,
    totalBalance: tokens
      .reduce((acc, val) => acc + val.usdBalance, 0)
      .toFixed(2),
  });
}

async function getAccountBalance(
  token: { name: string; mint: string; native: boolean; decimals: number },
  address: string,
) {
  if (token.native) {
    let balance = await connection.getBalance(new PublicKey(address));
    return balance / LAMPORTS_PER_SOL;
  }
  const ata = await getAssociatedTokenAddress(
    new PublicKey(token.mint),
    new PublicKey(address),
  );
  const account = (await getAccount(connection, ata)) || null;
  //const mint = await getMint(connection, new PublicKey(token.mint));
  return Number(account?.amount) / 10 ** token.decimals;
}
