"use client";

import Link from "next/link";
import L18Simple from "./components/L18Simple";

const Page = () => {
  return (
    <>
      <h3>L18表</h3>
      <div className="mt-2 text-sm">
        このアプリのL18表の使い方は
        <Link
          href="/exp-design/orthogonal-array-l18/guide"
          className="text-indigo-600 underline hover:text-indigo-800"
        >
          こちら
        </Link>
      </div>
      <L18Simple />
    </>
  );
};

export default Page;
