import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "標高と水の沸点",
  description:
    "標高や気圧から水の沸点を計算し、標高と沸点の関係をグラフで表示します",
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <h3>標高と水の沸点</h3>
      <p>山の上では気圧が低いので、水は 100 ℃ より低い温度で沸騰します</p>
      {children}
    </div>
  );
};

export default Layout;
