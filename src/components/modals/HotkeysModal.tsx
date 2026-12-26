import React, { useEffect } from "react";
import { AppIcon } from "../common/AppIcon";

interface HotkeysModalProps {
  open: boolean;
  onClose: () => void;
  enabled: boolean;
  onToggleEnabled: () => void;
}

const SHORTCUTS = [
  { keys: "Shift + W", desc: "Alış simulyasiyası aç" },
  { keys: "Shift + S", desc: "Satış simulyasiyası aç" },
  { keys: "Shift + A", desc: "Məbləği azalt (-$5)" },
  { keys: "Shift + D", desc: "Məbləği artır (+$5)" },
];

export const HotkeysModal: React.FC<HotkeysModalProps> = ({
  open,
  onClose,
  enabled,
  onToggleEnabled,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(15,16,19,0.7)]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Klaviatura qısayolları"
        className="animate-modal-in w-full max-w-[400px] max-h-full bg-[#23283B] border border-[#8EA5C0]/25 rounded-[20px] shadow-2xl overflow-y-auto"
      >
        <div className="h-11 px-4 bg-[#2A3144] border-b border-[#8EA5C0]/15 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AppIcon name="navigation/hotkeys" size={18} color="#3099F5" />
            <span className="text-xs font-semibold text-white">
              Klaviatura qısayolları
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Qısayolları bağla"
            className="text-[#8EA5C0] hover:text-white p-1"
          >
            <AppIcon name="settings/close" size={14} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#1E2335] border border-[#8EA5C0]/15">
            <div>
              <div className="text-xs font-semibold text-white">
                Qısayolları aktivləşdir
              </div>
              <div className="text-[11px] text-[#8EA5C0]">
                Mətn sahələrində yazarkən avtomatik nəzərə alınmır
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={onToggleEnabled}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${
                enabled
                  ? "bg-[#32AC41] text-white"
                  : "bg-[#2A3144] text-[#8EA5C0] hover:text-white"
              }`}
            >
              {enabled ? "Aktiv" : "Deaktiv"}
            </button>
          </div>

          {/* Dark Keyboard Diagram */}
          <div className="p-3 rounded-lg bg-[#191D2E] border border-[#8EA5C0]/12 grid grid-cols-4 gap-2 text-center">
            {["W", "A", "S", "D"].map((k) => (
              <div
                key={k}
                className={`py-2 rounded border text-xs font-bold ${
                  enabled
                    ? "bg-[#2A3144] border-[#3099F5]/60 text-white"
                    : "bg-[#23283B] border-[#8EA5C0]/15 text-[#8EA5C0]"
                }`}
              >
                Shift + {k}
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            {SHORTCUTS.map((s) => (
              <div
                key={s.keys}
                className="flex items-center justify-between px-3 py-2 rounded bg-[#1E2335] text-xs"
              >
                <span className="text-[#8EA5C0]">{s.desc}</span>
                <kbd className="px-2 py-0.5 rounded bg-[#2A3144] text-white font-semibold tabular-nums">
                  {s.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
