export interface TokenDetails {
  name: string;
  mint: string;
  native: boolean;
  image: string;
  price: number;
  decimals: number;
}

export const SUPPORTED_TOKENS: TokenDetails[] = [
  {
    name: "SOL",
    mint: "So11111111111111111111111111111111111111112",
    native: true,
    image:
      "https://tse2.mm.bing.net/th/id/OIP.e7h1xq57uYafjAHba3ch5wHaHa?pid=Api&P=0&h=180",
    price: 0,
    decimals: 9,
  },
  {
    name: "USDC",
    mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    native: false,
    image:
      "https://png.pngtree.com/png-clipart/20221113/ourmid/pngtree-usdc-blue-coin-3d-rendering-front-view-cryptocurrency-illustration-cartoon-style-png-image_6443097.png",
    price: 0,
    decimals: 6,
  },
  {
    name: "USDT",
    mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
    native: false,
    image:
      "https://tse1.mm.bing.net/th/id/OIP.9gpieio_eu5WqgIrIgYZpwHaHa?pid=Api&P=0&h=180",
    price: 0,
    decimals: 6,
  },
];
