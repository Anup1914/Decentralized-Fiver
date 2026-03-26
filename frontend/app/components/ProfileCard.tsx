"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PrimaryButton, TabButton } from "./Button";
import { useEffect, useState } from "react";
import { TokenWithBalance, useTokens } from "../api/Hooks/useToken";
import { TokenList } from "./TokenList";
import { Swap } from "./Swap";

type Tab = "tokens" | "send" | "add_funds" | "withdraw" | "swap";
const tabs: { id: Tab; name: String }[] = [
  { id: "tokens", name: "Tokens" },
  { id: "send", name: "Send" },
  { id: "add_funds", name: "Add Funds" },
  { id: "withdraw", name: "Withdraw" },
  { id: "swap", name: "Swap" },
];

//////just checking

export const ProfileCard = ({ publicKey }: { publicKey: string }) => {
  const session = useSession();
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<Tab>("tokens");
  const { tokenBalances, loading } = useTokens(publicKey);

  if (session.status === "loading") {
    //todo skeleton to be added
    return <div>Loading.......</div>;
  }

  if (!session.data?.user) {
    router.push("/login");
  }

  return (
    <div className="pt-8 flex justify-center">
      <div className="max-w-4xl bg-white rounded shadow w-full p-12">
        <Greeting
          image={session.data?.user?.image ?? ""}
          name={session.data?.user?.name ?? ""}
        />
        <div className="w-full flex px-10">
          {tabs.map((tab) => (
            <TabButton
              active={tab.id === selectedTab}
              onClickAction={() => setSelectedTab(tab.id)}
            >
              {tab.name.toLocaleUpperCase()}
            </TabButton>
          ))}
        </div>

        <div className={`${selectedTab === "tokens" ? "visible" : "hidden"}`}>
          <Assets
            publicKey={publicKey}
            tokenBalances={tokenBalances}
            loading={loading}
          />
        </div>
        <div className={`${selectedTab === "swap" ? "visible" : "hidden"}`}>
          <Swap publicKey={publicKey} tokenBalances={tokenBalances} />
        </div>
        <div className={`${selectedTab === "send" ? "visible" : "hidden"}`}>
          <PendingButtons />
        </div>
        <div
          className={`${selectedTab === "add_funds" ? "visible" : "hidden"}`}
        >
          <PendingButtons />
        </div>
        <div className={`${selectedTab === "withdraw" ? "visible" : "hidden"}`}>
          <PendingButtons />
        </div>
      </div>
    </div>
  );
};

function Assets({
  publicKey,
  tokenBalances,
  loading,
}: {
  publicKey: string;
  tokenBalances: {
    totalBalance: number;
    tokens: TokenWithBalance[];
  } | null;
  loading: boolean;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      let timeout = setTimeout(() => {
        setCopied(false);
      }, 3000);
      return () => {
        clearTimeout(timeout);
      };
    }
  }, [copied]);

  if (loading) {
    return "loading....";
  }

  return (
    <div className="text-slate-500 mt-4">
      <div className="mx-12 py-2">Account Assets</div>
      <div className="flex justify-between mx-12">
        <div className="flex">
          <div className="text-5xl font-bold text-black">
            ${tokenBalances?.totalBalance}
          </div>
          <div className="text-slate-500 font-bold flex flex-col justify-end text-3xl pl-2 pb-0">
            USD
          </div>
        </div>
        <div>
          <PrimaryButton
            onClickAction={() => {
              navigator.clipboard.writeText(publicKey);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Your wallet address"}
          </PrimaryButton>
        </div>
      </div>
      <div className="pt-4 bg-slate-50 p-12 mt-2">
        <TokenList tokens={tokenBalances?.tokens || []} />
      </div>
    </div>
  );
}

function Greeting({ image, name }: { image: string; name: string }) {
  return (
    <div className="flex mx-12">
      <img src={image} className="rounded-full w-16 h-16 mr-4" alt=""></img>
      <div className="text-2xl font-semibold flex flex-col justify-center">
        Welcome back,{name}
      </div>
    </div>
  );
}

function PendingButtons() {
  return (
    <div className="pt-4 mx-12 text-3xl font-bold bg-slate-50">
      Sorry for the inconvenience, We don't support these services as of now
    </div>
  );
}
