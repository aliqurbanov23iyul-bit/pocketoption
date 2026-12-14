import React from 'react';

interface FlagIconProps {
  code: string;
  size?: number;
}

export const SingleFlagIcon: React.FC<FlagIconProps> = ({ code, size = 20 }) => {
  const upper = ({EUR:'EU',USD:'US',GBP:'GB',JPY:'JP',CHF:'CH',AUD:'AU',CAD:'CA',XAU:'GOLD'} as Record<string,string>)[code] || code.toUpperCase();

  if (upper === 'EU') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Avropa İttifaqı bayrağı">
        <rect width="24" height="24" fill="#1E3A8A" />
        <circle cx="12" cy="6" r="1" fill="#FACC15" />
        <circle cx="16" cy="8" r="1" fill="#FACC15" />
        <circle cx="18" cy="12" r="1" fill="#FACC15" />
        <circle cx="16" cy="16" r="1" fill="#FACC15" />
        <circle cx="12" cy="18" r="1" fill="#FACC15" />
        <circle cx="8" cy="16" r="1" fill="#FACC15" />
        <circle cx="6" cy="12" r="1" fill="#FACC15" />
        <circle cx="8" cy="8" r="1" fill="#FACC15" />
      </svg>
    );
  }

  if (upper === 'US') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="ABŞ bayrağı">
        <rect width="24" height="24" fill="#F8FAFC" />
        <rect y="0" width="24" height="3.5" fill="#DC2626" />
        <rect y="7" width="24" height="3.5" fill="#DC2626" />
        <rect y="14" width="24" height="3.5" fill="#DC2626" />
        <rect y="21" width="24" height="3" fill="#DC2626" />
        <rect width="12" height="12" fill="#1E3A8A" />
        <circle cx="4" cy="4" r="0.9" fill="#F8FAFC" />
        <circle cx="8" cy="4" r="0.9" fill="#F8FAFC" />
        <circle cx="6" cy="7" r="0.9" fill="#F8FAFC" />
        <circle cx="4" cy="9.5" r="0.9" fill="#F8FAFC" />
        <circle cx="8" cy="9.5" r="0.9" fill="#F8FAFC" />
      </svg>
    );
  }

  if (upper === 'GB') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Böyük Britaniya bayrağı">
        <rect width="24" height="24" fill="#1E3A8A" />
        <path d="M0 0L24 24M24 0L0 24" stroke="#F8FAFC" strokeWidth="4" />
        <path d="M0 0L24 24M24 0L0 24" stroke="#DC2626" strokeWidth="1.8" />
        <rect x="9.5" y="0" width="5" height="24" fill="#F8FAFC" />
        <rect x="0" y="9.5" width="24" height="5" fill="#F8FAFC" />
        <rect x="10.5" y="0" width="3" height="24" fill="#DC2626" />
        <rect x="0" y="10.5" width="24" height="3" fill="#DC2626" />
      </svg>
    );
  }

  if (upper === 'JP') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Yaponiya bayrağı">
        <rect width="24" height="24" fill="#F8FAFC" />
        <circle cx="12" cy="12" r="5.5" fill="#DC2626" />
      </svg>
    );
  }

  if (upper === 'CH') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="İsveçrə bayrağı">
        <rect width="24" height="24" fill="#DC2626" />
        <rect x="10" y="5" width="4" height="14" fill="#F8FAFC" />
        <rect x="5" y="10" width="14" height="4" fill="#F8FAFC" />
      </svg>
    );
  }

  if (upper === 'AU') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Avstraliya bayrağı">
        <rect width="24" height="24" fill="#1E3A8A" />
        <rect x="0" y="0" width="11" height="11" fill="#1D4ED8" />
        <rect x="4.5" y="0" width="2" height="11" fill="#F8FAFC" />
        <rect x="0" y="4.5" width="11" height="2" fill="#F8FAFC" />
        <circle cx="17" cy="7" r="1.3" fill="#F8FAFC" />
        <circle cx="19" cy="13" r="1.2" fill="#F8FAFC" />
        <circle cx="15" cy="17" r="1.5" fill="#F8FAFC" />
      </svg>
    );
  }

  if (upper === 'CA') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Kanada bayrağı">
        <rect width="24" height="24" fill="#F8FAFC" />
        <rect width="6" height="24" fill="#DC2626" />
        <rect x="18" width="6" height="24" fill="#DC2626" />
        <polygon points="12,6 14,11 17,11 14,14 15,18 12,15 9,18 10,14 7,11 10,11" fill="#DC2626" />
      </svg>
    );
  }

  if (upper === 'AZ') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Azərbaycan bayrağı">
        <rect y="0" width="24" height="8" fill="#0EA5E9" />
        <rect y="8" width="24" height="8" fill="#DC2626" />
        <rect y="16" width="24" height="8" fill="#16A34A" />
        <circle cx="11.5" cy="12" r="2.4" fill="#F8FAFC" />
        <circle cx="12.3" cy="12" r="1.9" fill="#DC2626" />
      </svg>
    );
  }

  if (upper === 'TR') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Türkiyə bayrağı">
        <rect width="24" height="24" fill="#DC2626" />
        <circle cx="10.5" cy="12" r="4" fill="#F8FAFC" />
        <circle cx="11.8" cy="12" r="3.2" fill="#DC2626" />
        <circle cx="15.5" cy="12" r="1.2" fill="#F8FAFC" />
      </svg>
    );
  }

  if (upper === 'DE') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Almaniya bayrağı">
        <rect y="0" width="24" height="8" fill="#0F172A" />
        <rect y="8" width="24" height="8" fill="#DC2626" />
        <rect y="16" width="24" height="8" fill="#FACC15" />
      </svg>
    );
  }

  if (upper === 'CRYPTO') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Kripto aktiv">
        <rect width="24" height="24" fill="#1D4ED8" />
        <path d="M12 4L17 12L12 20L7 12L12 4Z" fill="#93C5FD" />
      </svg>
    );
  }

  if (upper === 'GOLD') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label="Qızıl əmtəə">
        <rect width="24" height="24" fill="#78350F" />
        <rect x="5" y="8" width="14" height="8" rx="1.5" fill="#FBBF24" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0 rounded-full overflow-hidden border border-slate-700/60" aria-label={upper}>
      <rect width="24" height="24" fill="#1E293B" />
      <text x="12" y="15" textAnchor="middle" fontSize="8" fill="#E2E8F0" fontWeight="600">
        {upper.slice(0, 2)}
      </text>
    </svg>
  );
};

export const FlagPair: React.FC<{ base: string; quote?: string }> = ({ base, quote }) => {
  return (
    <div className="inline-flex items-center shrink-0">
      <SingleFlagIcon code={base} size={20} />
      {quote && (
        <span className="-ml-1.5 inline-flex">
          <SingleFlagIcon code={quote} size={20} />
        </span>
      )}
    </div>
  );
};
