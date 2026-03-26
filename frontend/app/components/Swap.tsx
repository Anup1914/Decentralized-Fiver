"use client";

import { ReactNode, useEffect, useState } from "react";
import { SUPPORTED_TOKENS, TokenDetails } from "../lib/tokens";
import { TokenWithBalance } from "../api/Hooks/useToken";
import { PrimaryButton } from "./Button";
import axios from "axios";
import { Alexandria } from "next/font/google";

export function Swap({
  publicKey,
  tokenBalances,
}: {
  publicKey: string;
  tokenBalances: {
    totalBalance: number;
    tokens: TokenWithBalance[];
  } | null;
}) {
  const [baseAsset, setBaseAsset] = useState(SUPPORTED_TOKENS[0]);
  const [quoteAsset, setQuoteAsset] = useState(SUPPORTED_TOKENS[1]);
  const [baseAmount, setBaseAmount] = useState<string>();
  const [quoteAmount, setQuoteAmount] = useState<string>();
  const [fetchingQuote, setFetchingQuote] = useState(false);
  const [quoteResponse, setQuoteResponse] = useState(null);

  useEffect(() => {
    if (!baseAmount || baseAmount === "0") {
      setQuoteAmount("0");
      return;
    }
    setFetchingQuote(true);
    axios
      .get(
        `https://lite-api.jup.ag/swap/v1/quote?inputMint=${baseAsset.mint}&outputMint=${quoteAsset.mint}&amount=${Number(baseAmount) * Number(10 ** baseAsset.decimals)}&slippageBps=50&restrictIntermediateTokens=true`,
      )
      .then((res) => {
        setQuoteAmount(
          (
            Number(res.data.outAmount) / Number(10 ** quoteAsset.decimals)
          ).toString(),
        );
        setFetchingQuote(false);
        setQuoteResponse(res.data);
      });
  }, [baseAmount, baseAsset, quoteAsset]);

  return (
    <div className="p-12 bg-slate-50">
      <div className="pb-4 font-bold text-2xl">Swap Tokens</div>
      <SwapInputRow
        onSelect={(asset) => {
          setBaseAsset(asset);
        }}
        amount={baseAmount}
        onAmountChange={(value) => {
          setBaseAmount(value);
        }}
        selectedToken={baseAsset}
        title={"You pay:"}
        subtitle={
          <div className="text-slate-500 pt-1 text-sm pl-1 flex">
            <div className="font-normal pr-1">Current Balances:</div>
            <div className="font-semibold">
              {
                tokenBalances?.tokens.find((x) => x.name === baseAsset.name)
                  ?.balance
              }{" "}
              {baseAsset.name}
            </div>
          </div>
        }
        topBorderEnabled={true}
        bottomBorderEnabled={false}
      />
      <div className="flex justify-center">
        <div
          onClick={() => {
            let baseAssetTemp = baseAsset;
            setQuoteAsset(baseAssetTemp);
            setBaseAsset(quoteAsset);
          }}
          className="cursor-pointer rounded-full w-10 h-10 border absolute mt-[-20px] bg-white flex justify-center pt-2"
        >
          <SwapIcon />
        </div>
      </div>

      <SwapInputRow
        inputLoading={fetchingQuote}
        inputDisabled={true}
        amount={quoteAmount}
        onAmountChange={(value) => {
          setQuoteAmount(value);
        }}
        onSelect={(asset) => {
          setQuoteAsset(asset);
        }}
        selectedToken={quoteAsset}
        title={"You recieve:"}
        topBorderEnabled={false}
        bottomBorderEnabled={true}
      />
      <div className="flex justify-end pt-4">
        <PrimaryButton
          onClickAction={async () => {
            //trigger swap
            try {
              const res = await axios.post("/api/Swap", { quoteResponse });
              if (res.data.txnId) {
                alert("Swap Done!");
              }
            } catch (error) {
              alert("Error while sending a txn");
            }
          }}
        >
          Swap
        </PrimaryButton>
      </div>
    </div>
  );
}

function SwapInputRow({
  onSelect,
  amount,
  onAmountChange,
  selectedToken,
  title,
  subtitle,
  topBorderEnabled,
  bottomBorderEnabled,
  inputDisabled,
  inputLoading,
}: {
  onSelect: (asset: TokenDetails) => void;
  onAmountChange?: (value: string) => void;
  selectedToken: TokenDetails;
  amount?: string;
  title: string;
  subtitle?: ReactNode;
  topBorderEnabled: boolean;
  bottomBorderEnabled: boolean;
  inputDisabled?: boolean;
  inputLoading?: boolean;
}) {
  return (
    <div
      className={`border flex justify-between p-6 ${topBorderEnabled ? "rounded-t-xl" : ""} ${bottomBorderEnabled ? "rounded-b-xl" : ""}`}
    >
      <div>
        <div className="font-semibold text-xs mb-1">{title}</div>
        <AssetSelector selectedToken={selectedToken} onSelect={onSelect} />
        {subtitle}
      </div>
      <div>
        <input
          disabled={inputDisabled}
          onChange={(e) => {
            onAmountChange?.(e.target.value);
          }}
          placeholder="0"
          type="text"
          className="text-3xl bg-slate-50 outline-none p-6"
          dir="rtl"
          value={inputLoading ? "loading" : amount}
        ></input>
      </div>
    </div>
  );
}

function AssetSelector({
  selectedToken,
  onSelect,
}: {
  selectedToken: TokenDetails;
  onSelect: (asset: TokenDetails) => void;
}) {
  return (
    <div className="w-24">
      <select
        onChange={(e) => {
          const selectedToken = SUPPORTED_TOKENS.find(
            (x) => x.name === e.target.value,
          );
          if (selectedToken) {
            onSelect(selectedToken);
          }
        }}
        id="countries"
        className="block w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500"
      >
        {SUPPORTED_TOKENS.map((token) => (
          <option selected={selectedToken.name === token.name}>
            {token.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function SwapIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke-width="1.5"
      stroke="currentColor"
      className="size-6"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5"
      />
    </svg>
  );
}
