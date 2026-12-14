import React from "react";

interface SentimentBarProps {
  buyPercent: number;
  visible: boolean;
}

export const SentimentBar: React.FC<SentimentBarProps> = ({
  buyPercent,
  visible,
}) => {
  if (!visible) return null;

  const clampedBuy = Math.max(12, Math.min(88, Math.round(buyPercent)));
  const sellPercent = 100 - clampedBuy;

  return (
    <div
      title="Sentiment göstəricisi (Nümunə)"
      aria-label={`Nümunə sentiment: Alış ${clampedBuy}%, Satış ${sellPercent}%`}
      className="hidden lg:flex w-[24px] h-full bg-[#22283a] border-l border-[#8EA5C0]/10 flex-col items-center justify-between py-2 select-none shrink-0"
    >
      <span className="text-[10px] font-semibold text-[#32AC41] tabular-nums leading-none">
        {clampedBuy}%
      </span>

      <div className="flex-1 w-[8px] my-1.5 flex flex-col gap-0 justify-center">
        <div
          className="w-full rounded-full bg-[#32AC41] transition-[height] duration-500 ease-out"
          style={{ height: `${clampedBuy}%` }}
        />
        <div className="w-2.5 h-[1.5px] -ml-[2.5px] bg-[#8EA5C0]/55 rounded-full shrink-0" />
        <div
          className="w-full rounded-full bg-[#F3382C] transition-[height] duration-500 ease-out"
          style={{ height: `${sellPercent}%` }}
        />
      </div>

      <span className="text-[10px] font-semibold text-[#F3382C] tabular-nums leading-none">
        {sellPercent}%
      </span>
    </div>
  );
};
