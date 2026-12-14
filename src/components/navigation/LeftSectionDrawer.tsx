import React, { useState } from "react";
import { SAMPLE_CHAT_MESSAGES } from "../../data/mockPanelsData";
import type { LeftNavSection, SimulatedTrade } from "../../types/trading";
import { formatCurrency } from "../../utils/tradingLogic";
import { AppIcon } from "../common/AppIcon";

interface LeftSectionDrawerProps {
  section: LeftNavSection;
  open: boolean;
  onClose: () => void;
  balance: number;
  currency: "USD" | "AZN";
  closedTrades: SimulatedTrade[];
  onResetBalance: () => void;
}

export const LeftSectionDrawer: React.FC<LeftSectionDrawerProps> = ({
  section,
  open,
  onClose,
  balance,
  currency,
  closedTrades,
  onResetBalance,
}) => {
  const [chatMessages, setChatMessages] = useState(SAMPLE_CHAT_MESSAGES);
  const [chatInput, setChatInput] = useState("");
  const [selectedSubItem, setSelectedSubItem] = useState<string>("default");

  if (!open) return null;

  if(section==="trading")return <aside className="trade-choice" aria-label="Ticarət">
  {["Sürətli ticarət","Shares Trading","Forex MT4","Forex MT5"].flatMap((type,i)=>["Real hesab","Demo Hesab"].map((label,j)=><button key={type+label} disabled={i+j!==0} onClick={onClose}><span style={{backgroundPosition:`-119px -${21+(i*2+j)*66}px`}}/>{type} {label}</button>))}
  <small>Simulyasiya · Real hesab bağlantısı yoxdur</small></aside>
  const titles: Record<LeftNavSection, string> = {
    trading: "Ticarət",
    finance: "Maliyyə (Önizləmə)",
    profile: "Profil",
    market: "Bazar",
    activities: "Fəaliyyətlər",
    chat: "Söhbət",
    help: "Yardım",
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatMessages((prev) => [
      ...prev,
      {
        id: `local-${Date.now()}`,
        author: "Siz (Simulyasiya)",
        time: "İndi",
        text,
      },
    ]);
    setChatInput("");
  };

  return (
    <aside
      aria-label={titles[section]}
      className="animate-popover-in w-full sm:w-[320px] bg-[#1E2131] border-r border-[#8EA5C0]/15 flex flex-col shrink-0 h-full z-30 absolute lg:relative inset-y-0 left-0"
    >
      {/* 40px Header */}
      <div className="h-[40px] bg-[#2A3144] border-b border-[#8EA5C0]/15 px-3 flex items-center justify-between shrink-0">
        <span className="text-[13px] font-semibold text-white">
          {titles[section]}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Bölməni bağla"
          className="text-[#8EA5C0] hover:text-white p-1 rounded"
        >
          <AppIcon name="settings/close" size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto oxinvo-scroll p-3 space-y-2.5 text-xs">
        {section === "finance" && (
          <>
            <div className="p-2.5 rounded-md bg-[#262C41] border border-[#FFBC48]/30 text-[#FFBC48] text-[11px] leading-snug flex items-start gap-2">
              <AppIcon name="notifications/warning" size={16} color="#FFBC48" />
              <span>
                Maliyyə bölməsi yalnız vizual önizləmədir. Real depozit, ödəniş
                və ya pul çıxarışı mövcud deyil.
              </span>
            </div>

            <div className="p-3 rounded-md bg-[#23283B] border border-[#8EA5C0]/15 flex items-center justify-between">
              <div>
                <div className="text-[#8EA5C0] text-[11px]">Balans</div>
                <div className="text-base font-bold text-white tabular-nums mt-0.5">
                  {formatCurrency(balance, currency)}
                </div>
              </div>
              <button
                type="button"
                onClick={onResetBalance}
                className="px-2.5 py-1.5 rounded bg-[#2A3144] hover:bg-[#3099F5]/20 border border-[#3099F5]/40 text-white text-[11px] font-semibold transition-colors"
              >
                Balansı sıfırla
              </button>
            </div>

            {[
              {
                id: "deposit",
                icon: "finance/deposit",
                title: "Depozit (Önizləmə)",
                desc: "Ödəniş üsulları simulyasiya interfeysi",
              },
              {
                id: "vault",
                icon: "finance/vault",
                title: "Kassa / Seyf",
                desc: "Virtual vəsait saxlama önizləməsi",
              },
              {
                id: "withdraw",
                icon: "finance/withdraw",
                title: "Vəsait çıxarışı (Önizləmə)",
                desc: "Real çıxarış əməliyyatı deaktivdir",
              },
              {
                id: "history",
                icon: "finance/history",
                title: "Maliyyə tarixçəsi",
                desc: "Nümunə köçürmə jurnalı",
              },
              {
                id: "cashback",
                icon: "finance/cashback",
                title: "Keşbek proqramı",
                desc: "Aylıq 5% virtual qaytarılma nümunəsi",
              },
              {
                id: "promo",
                icon: "finance/promo",
                title: "Promokodlar",
                desc: "Aktiv test kodu: DEMO26",
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedSubItem(item.id)}
                className={`w-full p-2.5 rounded-md border text-left flex items-center gap-3 transition-colors ${
                  selectedSubItem === item.id
                    ? "bg-[#2A3144] border-[#3099F5]/50"
                    : "bg-[#23283B] border-[#8EA5C0]/12 hover:bg-[#2A3144]/70"
                }`}
              >
                <AppIcon name={item.icon} size={20} color="#8EA5C0" />
                <div className="min-w-0">
                  <div className="font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-[#8EA5C0] truncate">
                    {item.desc}
                  </div>
                  {selectedSubItem === item.id && (
                    <div className="mt-2 text-sky-300">
                      {
                        (
                          {
                            deposit: "Ödəniş vasitələri qoşulmayıb.",
                            withdraw: "Vəsait çıxarılması mövcud deyil.",
                            vault: "Seyf balansı · 0",
                            history: "Köçürmə yoxdur.",
                            cashback: "Nağdlaşdırma dəstəklənmir.",
                            promo: "Kodlar yalnız nümunədir.",
                          } as Record<string, string>
                        )[item.id]
                      }
                    </div>
                  )}
                </div>
              </button>
            ))}
          </>
        )}

        {section === "market" && (
          <>
            <div className="p-3 rounded-md bg-[#23283B] border border-[#8EA5C0]/15">
              <div className="text-[11px] text-[#8EA5C0]">
                Virtual Kristallar
              </div>
              <div className="text-lg font-bold text-[#3099F5] tabular-nums mt-0.5">
                1,250
              </div>
              <div className="text-[11px] text-[#8EA5C0] mt-1">
                Bazar bölməsində virtual mükafat önizləmələri yer alır.
              </div>
            </div>
            {[
              {
                title: "Risksız əməliyyat (Nümunə)",
                cost: "500 kristal",
                desc: "Virtual zərər sığortası önizləməsi",
              },
              {
                title: "Ödəniş artırıcı +5%",
                cost: "750 kristal",
                desc: "Simulyasiya gəlir faizi bonusu",
              },
              {
                title: "Balans bərpa paketi",
                cost: "Pulsuz",
                desc: "Balansı 50 000 AZN səviyyəsinə qaytarır",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/12 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-[#8EA5C0] mt-0.5">
                    {item.desc}
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#F6AF33] shrink-0">
                  {item.cost}
                </span>
              </div>
            ))}
          </>
        )}

        {section === "activities" && (
          <>
            {[
              {
                icon: "profile/tasks",
                title: "Gündəlik tapşırıqlar",
                desc: "3 simulyasiya əməliyyatı aç (Nümunə)",
                progress: "1 / 3",
              },
              {
                icon: "profile/gift",
                title: "Hədiyyə sandığı",
                desc: "Virtual təlim mükafatı",
                progress: "Hazır",
              },
              {
                icon: "profile/trophy",
                title: "Həftəlik turnir",
                desc: "liderlər cədvəli önizləməsi",
                progress: "Aktiv",
              },
              {
                icon: "profile/loyalty",
                title: "Nailiyyətlər",
                desc: "İlk Şam qrafiki keçidi tamamlandı",
                progress: "4 / 12",
              },
            ].map((act) => (
              <div
                key={act.title}
                className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/12 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AppIcon name={act.icon} size={20} color="#3099F5" />
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{act.title}</div>
                    <div className="text-[11px] text-[#8EA5C0] truncate">
                      {act.desc}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#32AC41] shrink-0">
                  {act.progress}
                </span>
              </div>
            ))}
          </>
        )}

        {section === "chat" && (
          <div className="flex flex-col h-full gap-2.5">
            <div className="text-[11px] text-[#8EA5C0] bg-[#23283B] p-2 rounded border border-[#8EA5C0]/10">
              Yerli söhbət simulyasiyası — mesajlar yalnız brauzerinizdə
              görünür.
            </div>
            <div className="flex-1 space-y-2">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/12"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#3099F5]">
                      {msg.author}
                    </span>
                    <span className="text-[#8EA5C0]">{msg.time}</span>
                  </div>
                  <p className="text-white/90 text-xs mt-1 leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSendChat}
              className="flex items-center gap-1.5 pt-1"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Nümunə mesaj yazın..."
                className="flex-1 h-9 bg-[#1E2335] border border-[#8EA5C0]/20 rounded px-2.5 text-xs text-white placeholder-[#8EA5C0]/60 focus:outline-none focus:border-[#3099F5]"
              />
              <button
                type="submit"
                aria-label="Mesaj göndər"
                className="h-9 px-3 rounded bg-[#3099F5] hover:bg-[#2388E4] text-white flex items-center justify-center transition-colors"
              >
                <AppIcon name="settings/send" size={14} color="#FFFFFF" />
              </button>
            </form>
          </div>
        )}

        {section === "help" && (
          <>
            {[
              {
                icon: "profile/support",
                title: "Dəstək mərkəzi",
                desc: "Simulyasiya sualları və köməkçi məlumat",
              },
              {
                icon: "profile/guide",
                title: "Platforma bələdçisi",
                desc: "Qrafik növləri, indikatorlar və rəsm alətləri",
              },
              {
                icon: "navigation/social",
                title: "İcma və rəylər",
                desc: "Tədris müzakirələri önizləməsi",
              },
              {
                icon: "navigation/hotkeys",
                title: "Klaviatura qısayolları",
                desc: "Sağ menyudan aktivləşdirilə bilər",
              },
            ].map((h) => (
              <div
                key={h.title}
                className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/12 flex items-center gap-3"
              >
                <AppIcon name={h.icon} size={20} color="#8EA5C0" />
                <div>
                  <div className="font-semibold text-white">{h.title}</div>
                  <div className="text-[11px] text-[#8EA5C0]">{h.desc}</div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </aside>
  );
};
