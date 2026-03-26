import { Connection } from "@solana/web3.js";
import axios from "axios";
import { SUPPORTED_TOKENS } from "./tokens";

let LAST_UPDATED: number | null = null;
let prices: Record<string, { usdPrice: number }> = {};
const TOKEN_PRICE_REFRESH_INTERVAL = 60 * 1000;

export const connection = new Connection("https://api.mainnet.solana.com");

export async function getSupportedTokens() {
  if (
    !LAST_UPDATED ||
    new Date().getTime() - LAST_UPDATED > TOKEN_PRICE_REFRESH_INTERVAL
  ) {
    const ids = SUPPORTED_TOKENS.map((token) => token.mint).join(",");
    prices = await getPrices(ids);
    LAST_UPDATED = new Date().getTime();
  }
  return SUPPORTED_TOKENS.map((s) => ({
    ...s,
    price: prices[s.mint]?.usdPrice || 0,
  }));
}

async function getPrices(mints: string) {
  const response = await axios(`https://lite-api.jup.ag/price/v3?ids=${mints}`);
  return response.data;
}
