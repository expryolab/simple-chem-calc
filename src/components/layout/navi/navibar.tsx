"use client";
import { FaCalculator } from "react-icons/fa";
import { MdOutlineScale } from "react-icons/md";
import { MdScale } from "react-icons/md";
import { CiBeaker1 } from "react-icons/ci";
import { IoIosBeaker } from "react-icons/io";
import { CiViewTable } from "react-icons/ci";
import { MdScience, MdShowChart } from "react-icons/md";
import { GiWeightScale } from "react-icons/gi";
import {
  LuAtom,
  LuCookingPot,
  LuFlaskConical,
  LuMountainSnow,
  LuPersonStanding,
  LuWine,
} from "react-icons/lu";
import { TbMatrix } from "react-icons/tb";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import Link from "next/link";

export const NaviBar = () => {
  return (
    <NavigationMenu.Root className="">
      <NavigationMenu.List className="">
        <NavigationMenu.Item className="">
          <NavigationMenu.Link asChild className="">
            <Link href="/" className="NavigationMenuRoot">
              <FaCalculator className="inline-block mr-2 mb-1 " />
              ホーム
            </Link>
          </NavigationMenu.Link>
        </NavigationMenu.Item>
        <NavigationMenu.Item className="relative">
          <NavigationMenu.Trigger className="NavigationMenuRoot">
            <LuFlaskConical className="inline-block mr-2 mb-1" />
            溶液濃度計算
          </NavigationMenu.Trigger>
          <NavigationMenu.Content className="NavigationMenuContent">
            <p className="text-xs font-semibold text-gray-400 px-3 pt-1 pb-0.5 uppercase tracking-wide">
              %計算
            </p>
            <NavigationMenu.Link asChild className="">
              <Link href="/proportion" className="NavigationMenuSubRoot pl-6">
                <MdOutlineScale className="inline-block mr-2 mb-1" />
                実量 → %
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/prorate" className="NavigationMenuSubRoot pl-6">
                <MdScale className="inline-block mr-2 mb-1" />% → 実量
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/phr" className="NavigationMenuSubRoot pl-6">
                <GiWeightScale className="inline-block mr-2 mb-1" />
                重量部(phr)計算
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/percent" className="NavigationMenuSubRoot">
                <CiBeaker1 className="inline-block mr-2 mb-1" />
                濃度計算
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/dilution" className="NavigationMenuSubRoot">
                <IoIosBeaker className="inline-block mr-2 mb-1" />
                希釈計算
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/molar-mass" className="NavigationMenuSubRoot">
                <LuAtom className="inline-block mr-2 mb-1" />
                モル質量計算
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/molarity" className="NavigationMenuSubRoot">
                <MdScience className="inline-block mr-2 mb-1" />
                モル濃度計算
              </Link>
            </NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item className="">
          <NavigationMenu.Link asChild className="">
            <Link href="/calibration" className="NavigationMenuRoot">
              <MdShowChart className="inline-block mr-2 mb-1" />
              検量線作成
            </Link>
          </NavigationMenu.Link>
        </NavigationMenu.Item>
        <NavigationMenu.Item className="relative">
          <NavigationMenu.Trigger className="NavigationMenuRoot">
            <TbMatrix className="inline-block mr-2 mb-1" />
            実験計画法
          </NavigationMenu.Trigger>
          <NavigationMenu.Content className="NavigationMenuContent">
            <NavigationMenu.Link asChild className="">
              <Link
                href="/exp-design/orthogonal-array-l8"
                className="NavigationMenuSubRoot"
              >
                <CiViewTable className="inline-block mr-2 mb-1" />
                L(8)表
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link
                href="/exp-design/orthogonal-array-l8-interaction"
                className="NavigationMenuSubRoot"
              >
                <CiViewTable className="inline-block mr-2 mb-1" />
                L(8)表（交互作用あり）
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link
                href="/exp-design/orthogonal-array-l9"
                className="NavigationMenuSubRoot"
              >
                <CiViewTable className="inline-block mr-2 mb-1" />
                L(9)表
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link
                href="/exp-design/orthogonal-array-l18"
                className="NavigationMenuSubRoot"
              >
                <CiViewTable className="inline-block mr-2 mb-1" />
                L(18)表
              </Link>
            </NavigationMenu.Link>
          </NavigationMenu.Content>
        </NavigationMenu.Item>
        <NavigationMenu.Item className="relative">
          <NavigationMenu.Trigger className="NavigationMenuRoot">
            おまけ
          </NavigationMenu.Trigger>
          <NavigationMenu.Content className="NavigationMenuContent">
            <NavigationMenu.Link asChild className="">
              <Link
                href="/bonus/serving-scale"
                className="NavigationMenuSubRoot"
              >
                <LuCookingPot className="inline-block mr-2 mb-1" />
                料理を作る時の分量調整
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/bonus/alcohol" className="NavigationMenuSubRoot">
                <LuWine className="inline-block mr-2 mb-1" />
                お酒に含まれるアルコール量は？
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link
                href="/bonus/boiling-point"
                className="NavigationMenuSubRoot"
              >
                <LuMountainSnow className="inline-block mr-2 mb-1" />
                山の上では何℃で沸騰する？
              </Link>
            </NavigationMenu.Link>
            <NavigationMenu.Link asChild className="">
              <Link href="/bonus/bmi" className="NavigationMenuSubRoot">
                <LuPersonStanding className="inline-block mr-2 mb-1" />
                身長と体重からBMIを計算
              </Link>
            </NavigationMenu.Link>
            {/* <NavigationMenu.Link asChild className="">
              <Link href="/bonus/jyotai" className="NavigationMenuSubRoot">
                <RiScales2Fill className="inline-block mr-2 mb-1" />
                jyotaiテスト
              </Link>
            </NavigationMenu.Link> */}
          </NavigationMenu.Content>
        </NavigationMenu.Item>
      </NavigationMenu.List>
    </NavigationMenu.Root>
  );
};
