import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "モル質量計算",
  description: "化学式からモル質量(g/mol)と元素ごとの質量%を計算します",
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <h3>モル質量計算</h3>
      <p>化学式からモル質量(g/mol)と元素ごとの質量%を求めます</p>
      {children}
    </div>
  );
};

export default Layout;
