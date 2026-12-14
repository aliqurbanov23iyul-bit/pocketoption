import { AppIcon } from "./AppIcon";
import React from "react";
import { getAssetIconPlaceholder } from "../../data/assetIconMap";
import type { SampleAsset } from "../../types/trading";

interface AssetBadgeProps {
  asset: Pick<SampleAsset, "category" | "baseCode" | "quoteCode">;
  size?: "sm" | "md";
}

export const AssetBadge: React.FC<AssetBadgeProps> = ({
  asset,
  size = "md",
}) => {
  if (asset.category === "currencies")
    return (
      <span className="inline-flex shrink-0">
        {[asset.baseCode, asset.quoteCode].map((code, i) => (
          <img
            key={code}
            width={size === "sm" ? 18 : 20}
            height={20}
            alt=""
            className={i ? "-ml-2 ring-1 ring-slate-700 rounded-full" : ""}
            src={"/assets/icons/flags/" + code.toLowerCase() + ".svg"}
          />
        ))}
      </span>
    );
  const palette = getAssetIconPlaceholder(asset.category);
  const dim = size === "sm" ? 18 : 20;
  const fontSize = size === "sm" ? "text-[7px]" : "text-[8px]";

  return (
    <span
      className="relative inline-flex items-center shrink-0 select-none"
      style={{ width: dim * 1.65, height: dim }}
      aria-hidden="true"
    >
      <span
        className={`inline-flex items-center justify-center rounded-full font-semibold tracking-tight ${fontSize}`}
        style={{
          width: dim,
          height: dim,
          backgroundColor: palette.primaryBg,
          border: `1.5px solid ${palette.primaryBorder}`,
          color: palette.primaryText,
          zIndex: 2,
        }}
      >
        {asset.baseCode.slice(0, 3)}
      </span>
      <span
        className={`inline-flex items-center justify-center rounded-full font-semibold tracking-tight -ml-2 ${fontSize}`}
        style={{
          width: dim,
          height: dim,
          backgroundColor: palette.secondaryBg,
          border: `1.5px solid ${palette.secondaryBorder}`,
          color: palette.secondaryText,
          zIndex: 1,
        }}
      >
        {asset.quoteCode || asset.category.slice(0, 2).toUpperCase()}
      </span>
    </span>
  );
};
