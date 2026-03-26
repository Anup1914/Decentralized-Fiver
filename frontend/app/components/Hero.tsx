"use client";
import { signIn, useSession } from "next-auth/react";
import { SecondaryButton } from "./Button";
import { useRouter } from "next/navigation";

export const Hero = () => {
  const session = useSession();
  const router = useRouter();
  return (
    <div>
      <div className="text-5xl font-medium">
        <span>The Indian Cryptocurrency</span>
        <span className="text-blue-500 pl-2">Revolution</span>
      </div>
      <div className="flex justify-center pt-4 text-slate-600 text-2xl">
        Create a frictionless wallet from india with just a Google Account.
      </div>
      <div className="flex justify-center pt-2 text-2xl text-slate-500">
        Convert your INR into Cryptocurrency.
      </div>
      <div className="pt-4 flex justify-center">
        {session.data?.user ? (
          <SecondaryButton
            onClickAction={() => {
              router.push("/dashboard");
            }}
          >
            Go to Dashboard
          </SecondaryButton>
        ) : (
          <SecondaryButton
            onClickAction={() => {
              signIn("google");
            }}
          >
            Login with google
          </SecondaryButton>
        )}
      </div>
    </div>
  );
};
