import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BMIの計算",
  description: "身長と体重からBMIを計算し、肥満度の判定と標準体重を表示します",
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <h3>BMIの計算</h3>
      <p>身長と体重から BMI（体格指数）と標準体重を計算します</p>
      {children}
    </div>
  );
};

export default Layout;
