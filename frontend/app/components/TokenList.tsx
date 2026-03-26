"use client";
import { TokenWithBalance } from "../api/Hooks/useToken";

export const TokenList = ({ tokens }: { tokens: TokenWithBalance[] }) => {
  return (
    <div>
      {tokens.map((t) => (
        <TokenRow token={t} />
      ))}
    </div>
  );
};

function TokenRow({ token }: { token: TokenWithBalance }) {
  return (
    <div className="flex justify-between mb-4">
      <div className="flex">
        <div>
          <img src={token.image} className="w-12 h-12 rounded-full mr-2"></img>
        </div>
        <div>
          <div className="font-bold">{token.name}</div>
          <div className="font-slim">
            1 {token.name} = ~${token.price}
          </div>
        </div>
      </div>
      <div>
        <div className="font-bold flex justify-end">{token.usdBalance}</div>
        <div className="font-slim flex justify-end">{token.balance}</div>
      </div>
    </div>
  );
}
