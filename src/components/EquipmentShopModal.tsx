import React, {useState} from 'react';
import {motion} from 'motion/react';
import {
  Check,
  Coins,
  Disc3,
  Package,
  Radio,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EQUIPMENT_LIST,
  RADIO_PRICE,
  RECORD_PLAYER_PRICE,
  VINYL_PACK_PRICE,
  VINYL_SINGLE_PRICE,
} from '../data/teas';
import {EquipmentId, EquipmentInfo} from '../types/tea';
import {soundEngine} from '../utils/soundEngine';

interface EquipmentShopModalProps {
  coins: number;
  ownedEquipmentIds: EquipmentId[];
  highlightedEquipmentId?: EquipmentId | null;
  hasRadio?: boolean;
  hasRecordPlayer?: boolean;
  hasVinylPack?: boolean;
  onBuyEquipment: (item: EquipmentInfo) => void;
  onBuyRadio?: () => void;
  onBuyRecordPlayer?: () => void;
  onBuyVinylPack?: () => void;
  onOpenVinylShop?: () => void;
  onClose: () => void;
}

const MODAL_EASE = [0.16, 1, 0.3, 1] as const;

export const EquipmentShopModal: React.FC<EquipmentShopModalProps> = React.memo(
  ({
    coins,
    ownedEquipmentIds,
    highlightedEquipmentId,
    hasRadio = false,
    hasRecordPlayer = false,
    hasVinylPack = false,
    onBuyEquipment,
    onBuyRadio,
    onBuyRecordPlayer,
    onBuyVinylPack,
    onOpenVinylShop,
    onClose,
  }) => {
    const [tab, setTab] = useState<'tea' | 'audio'>('tea');
    const ownedCount = ownedEquipmentIds.length;
    const totalCount = EQUIPMENT_LIST.length;

    return (
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        transition={{duration: 0.16}}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#18201B]/45 p-2.5 sm:p-4 select-none"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="equipment-shop-title"
          initial={{opacity: 0, scale: 0.94, y: 14}}
          animate={{opacity: 1, scale: 1, y: 0}}
          exit={{opacity: 0, scale: 0.95, y: 10}}
          transition={{duration: 0.22, ease: MODAL_EASE}}
          onClick={(e) => e.stopPropagation()}
          className="flex w-full max-w-[430px] max-h-[84dvh] flex-col overflow-hidden rounded-2xl border-2 border-[#C8B288] bg-[#FDFCF7] shadow-2xl"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#1F2823]/10 px-3.5 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#2E6F40] text-white">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2
                  id="equipment-shop-title"
                  className="font-display text-sm sm:text-base font-bold text-[#1F2823] truncate"
                >
                  ร้านอุปกรณ์ประจำร้าน
                </h2>
                <p className="text-[10px] text-[#5A655D]">
                  {tab === 'tea'
                    ? `อุปกรณ์ชงชา ${ownedCount}/${totalCount} ชิ้น · ซื้อแล้วจะขึ้นบนโต๊ะทันที`
                    : 'ซื้อวิทยุ เครื่องเล่นแผ่นเสียง และแผ่นเพลง'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-xl border border-[#C89D54]/45 bg-[#FFF6E0] px-2.5 py-1 text-xs font-bold text-[#7A5114]">
                <Coins className="h-3.5 w-3.5 text-[#C89D54]" aria-hidden="true" />
                <span className="font-mono-num">{coins}</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดร้านอุปกรณ์"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#EAE6DC] text-[#2A312C] hover:bg-[#DDD8CC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact 2-Tab Bar */}
          <div className="flex shrink-0 items-center gap-1 border-b border-[#1F2823]/10 bg-[#F2EEE4] p-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setTab('tea');
              }}
              className={`flex flex-1 min-h-[34px] items-center justify-center gap-1.5 rounded-xl px-2 text-[11.5px] font-bold transition-colors ${
                tab === 'tea'
                  ? 'bg-[#2E6F40] text-white shadow-xs'
                  : 'text-[#4A534D] hover:bg-white/70'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>อุปกรณ์ชงชา</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setTab('audio');
              }}
              className={`flex flex-1 min-h-[34px] items-center justify-center gap-1.5 rounded-xl px-2 text-[11.5px] font-bold transition-colors ${
                tab === 'audio'
                  ? 'bg-[#2B241E] text-[#FCEEC8] shadow-xs'
                  : 'text-[#4A534D] hover:bg-white/70'
              }`}
            >
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              <span>วิทยุ & แผ่นเสียง</span>
            </button>
          </div>

          {/* Tab Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
            {tab === 'tea' &&
              EQUIPMENT_LIST.map((item) => {
                const owned = ownedEquipmentIds.includes(item.id);
                const affordable = coins >= item.price;
                const isHighlighted = highlightedEquipmentId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2.5 rounded-xl border-[1.5px] p-2.5 transition-colors ${
                      owned
                        ? 'border-[#B9D8B2] bg-[#F5FAF2]'
                        : isHighlighted
                          ? 'border-[#C89D54] bg-[#FFF9EB]'
                          : 'border-[#1F2823]/12 bg-white'
                    }`}
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white text-xs font-bold shadow-xs"
                      style={{backgroundColor: item.accentColor ?? '#4F775A'}}
                    >
                      {owned ? (
                        <Check className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <p className="font-display text-xs font-bold text-[#1F2823] truncate">
                          {item.name}
                        </p>
                        {item.isNew && (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-[#B95B24] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                            ใหม่
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10px] text-[#5A655D] line-clamp-1">
                        {item.description}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {owned ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#2E6F40]/12 px-2.5 py-1.5 text-[10.5px] font-bold text-[#255C34]">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>มีแล้ว</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!affordable}
                          onClick={() => onBuyEquipment(item)}
                          className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-transform active:scale-95 ${
                            affordable
                              ? 'bg-[#2E6F40] text-white shadow-xs hover:bg-[#245732]'
                              : 'bg-[#E5E2D9] text-[#858B84] cursor-not-allowed'
                          }`}
                        >
                          <Coins className="h-3 w-3" aria-hidden="true" />
                          <span className="font-mono-num">{item.price}</span>
                          <span>ซื้อ</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

            {tab === 'audio' && (
              <>
                {/* Radio 200 */}
                <div
                  className={`flex items-center gap-2.5 rounded-xl border-[1.5px] p-2.5 ${
                    hasRadio
                      ? 'border-[#B9D8B2] bg-[#F5FAF2]'
                      : 'border-[#1F2823]/12 bg-white'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4A3525] text-[#F0C878]">
                    <Radio className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs font-bold text-[#1F2823]">
                      วิทยุไม้เรโทรประจำร้าน
                    </p>
                    <p className="text-[10px] text-[#5A655D]">
                      เปิดฟังเพลง FM ได้ครบทั้ง 12 สถานีบนเคาน์เตอร์ร้าน
                    </p>
                  </div>
                  <div className="shrink-0">
                    {hasRadio ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#2E6F40]/12 px-2.5 py-1.5 text-[10.5px] font-bold text-[#255C34]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>ซื้อแล้ว</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < RADIO_PRICE}
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playServeChime();
                          onBuyRadio?.();
                        }}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold active:scale-95 ${
                          coins >= RADIO_PRICE
                            ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                            : 'bg-[#E5E2D9] text-[#858B84] cursor-not-allowed'
                        }`}
                      >
                        <Coins className="h-3 w-3" aria-hidden="true" />
                        <span className="font-mono-num">{RADIO_PRICE}</span>
                        <span>ซื้อ</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Record Player / Turntable 500 */}
                <div
                  className={`flex items-center gap-2.5 rounded-xl border-[1.5px] p-2.5 ${
                    hasRecordPlayer
                      ? 'border-[#B9D8B2] bg-[#F5FAF2]'
                      : 'border-[#1F2823]/12 bg-white'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B241E] text-[#F0C878]">
                    <Disc3 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs font-bold text-[#1F2823]">
                      เครื่องเล่นแผ่นเสียง (Turntable)
                    </p>
                    <p className="text-[10px] text-[#5A655D]">
                      ตั้งโชว์ฝั่งซ้ายเคาน์เตอร์ แผ่นหมุนจริงเมื่อเปิดเล่นแผ่นที่ซื้อไว้
                    </p>
                  </div>
                  <div className="shrink-0">
                    {hasRecordPlayer ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#2E6F40]/12 px-2.5 py-1.5 text-[10.5px] font-bold text-[#255C34]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>ซื้อแล้ว</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < RECORD_PLAYER_PRICE}
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playServeChime();
                          onBuyRecordPlayer?.();
                        }}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold active:scale-95 ${
                          coins >= RECORD_PLAYER_PRICE
                            ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                            : 'bg-[#E5E2D9] text-[#858B84] cursor-not-allowed'
                        }`}
                      >
                        <Coins className="h-3 w-3" aria-hidden="true" />
                        <span className="font-mono-num">
                          {RECORD_PLAYER_PRICE}
                        </span>
                        <span>ซื้อ</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Vinyl Pack 250 */}
                <div
                  className={`flex items-center gap-2.5 rounded-xl border-[1.5px] p-2.5 ${
                    hasVinylPack
                      ? 'border-[#B9D8B2] bg-[#F5FAF2]'
                      : 'border-[#C89D54] bg-[#FFF8E6]'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9B5B3F] text-[#FCEEC8]">
                    <Package className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs font-bold text-[#1F2823]">
                      แพ็คแผ่นเสียงรวม (3 เพลงคุ้มค่า)
                    </p>
                    <p className="text-[10px] text-[#5A655D]">
                      Just the Two of Us · Here With Me · frutiger aero
                    </p>
                  </div>
                  <div className="shrink-0">
                    {hasVinylPack ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#2E6F40]/12 px-2.5 py-1.5 text-[10.5px] font-bold text-[#255C34]">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        <span>มีแล้ว</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < VINYL_PACK_PRICE}
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playServeChime();
                          onBuyVinylPack?.();
                        }}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold active:scale-95 ${
                          coins >= VINYL_PACK_PRICE
                            ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                            : 'bg-[#E5E2D9] text-[#858B84] cursor-not-allowed'
                        }`}
                      >
                        <Coins className="h-3 w-3" aria-hidden="true" />
                        <span className="font-mono-num">{VINYL_PACK_PRICE}</span>
                        <span>ซื้อ</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Jump to Single Vinyl Shop */}
                {onOpenVinylShop && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      onClose();
                      onOpenVinylShop();
                    }}
                    className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#C8A66A] bg-[#2B241E] px-4 text-xs font-bold text-[#FCEEC8] hover:bg-[#3A3028] active:scale-[0.98]"
                  >
                    <Disc3 className="h-4 w-4 text-[#F0C878]" aria-hidden="true" />
                    <span>
                      เปิดร้านแผ่นเสียงแยกเดี่ยว ({VINYL_SINGLE_PRICE}฿ / แผ่น)
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  },
);
