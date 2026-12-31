import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Lock, Search, ShoppingBag, X} from 'lucide-react';
import {isTeaUnlocked} from '../data/progression';
import {getEquipmentInfo, STARTER_TEA_ID, TEAS} from '../data/teas';
import {EquipmentId, TeaCategory, TeaType} from '../types/tea';

interface TeaSelectorModalProps {
  playerLevel: number;
  selectedTeaId: string;
  categoryFilter: 'all' | TeaCategory;
  onCategoryChange: (cat: 'all' | TeaCategory) => void;
  recommendedTeaIds?: string[];
  ownedEquipmentIds: EquipmentId[];
  coins: number;
  onRequestBuyEquipment: (equipmentId: EquipmentId) => void;
  onOpenShop: () => void;
  onSelectAndStart: (tea: TeaType) => void;
  onClose: () => void;
}

const CATEGORIES: {id: 'all' | TeaCategory; label: string; modalTitle: string}[] = [
  {id: 'all', label: 'ทั้งหมด', modalTitle: 'เลือกชงชา'},
  {id: 'matcha', label: 'มัทฉะ', modalTitle: 'ทำมัทฉะ'},
  {id: 'latte', label: 'ลาเต้', modalTitle: 'ทำลาเต้'},
  {id: 'green', label: 'ชาเขียว', modalTitle: 'ชงชาเขียว'},
  {id: 'oolong', label: 'อู่หลง', modalTitle: 'ชงอู่หลง'},
  {id: 'black', label: 'ชาดำ', modalTitle: 'ชงชาดำ'},
  {id: 'herbal', label: 'สมุนไพร', modalTitle: 'ชงสมุนไพร'},
];

export function getTeaRewardPreview(tea: TeaType): {warmth: number; xp: number} {
  const tierBonus = (tea.unlockLevel - 1) * 5;
  return {
    warmth: 15 + tierBonus,
    xp: 25 + tierBonus,
  };
}

export const TeaVesselIcon: React.FC<{tea: TeaType; locked?: boolean}> = React.memo(
  ({tea, locked = false}) => {
    const liquid = locked ? '#C5C3B8' : tea.lightColor;
    const liquidEdge = locked ? '#ABA99E' : tea.richColor;

  // White cup on saucer with green rosetta latte art
  if (tea.id === 'matcha-rosetta-latte') {
    const artBase = locked ? '#ABA99E' : '#5F9A46';
    const artCream = locked ? '#DDDAD0' : '#F4F8EC';
    return (
      <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-hidden="true">
        <ellipse cx="23" cy="40" rx="16" ry="4.5" fill="#1F2823" opacity="0.1" />
        <ellipse cx="23" cy="36.5" rx="16" ry="4.5" fill="#F4F2EA" stroke="#CECAC0" strokeWidth="1.2" />
        <path
          d="M33.5 23 C38.5 23, 39 30.5, 33 31"
          fill="none"
          stroke="#E5E1D6"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M11 20 C11 31.5, 16 36, 23 36 C30 36, 35 31.5, 35 20 Z"
          fill="#FAF8F2"
          stroke="#CFCAC0"
          strokeWidth="1.2"
        />
        <ellipse cx="23" cy="20" rx="12" ry="4.4" fill="#EAE6DC" stroke="#CFCAC0" strokeWidth="1" />
        <ellipse cx="23" cy="20" rx="10.2" ry="3.3" fill={artBase} />
        <ellipse cx="23" cy="19.8" rx="6.2" ry="2.1" fill={artCream} opacity="0.9" />
        <path
          d="M18.5 19.8 Q23 18 27.5 19.8 M20.5 20.6 Q23 19.3 25.5 20.6"
          fill="none"
          stroke={artBase}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Tall layered matcha latte cups (iced, strawberry, brown sugar, brown sugar cloud)
  if (tea.category === 'latte') {
    const bottomColor = locked
      ? '#C0BEB4'
      : tea.id === 'strawberry-matcha-latte'
        ? '#E37E90'
        : tea.id === 'brown-sugar-matcha-latte'
          ? '#B97E46'
          : tea.id === 'brown-sugar-cloud-latte'
            ? '#A96D39'
            : '#EFECE3';
    const milkColor = locked ? '#D5D2C7' : '#F4F1E8';
    const topMatcha = locked ? '#B2B0A6' : '#659E49';
    const topLight = locked ? '#C5C3B8' : '#85BD66';
    const emblemDot = locked ? '#9E9C92' : '#4C8237';
    const isCloud = tea.id === 'brown-sugar-cloud-latte';

    return (
      <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-hidden="true">
        <ellipse cx="24" cy="42.5" rx="9.5" ry="2.4" fill="#1F2823" opacity="0.12" />
        <defs>
          <clipPath id={`latte-clip-${tea.id}`}>
            <path d="M14.5 12 L33.5 12 L31.2 38.8 C31 40.3 27.8 41.2 24 41.2 C20.2 41.2 17 40.3 16.8 38.8 Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#latte-clip-${tea.id})`}>
          <rect x="14" y="12" width="20" height="30" fill={milkColor} />
          <rect x="14" y="33" width="20" height="9" fill={bottomColor} />
          <rect x="14" y="12" width="20" height="10.5" fill={topMatcha} />
          <circle cx="24" cy="28" r="2.2" fill={emblemDot} />
        </g>
        <path
          d="M14.5 12 L33.5 12 L31.2 38.8 C31 40.3 27.8 41.2 24 41.2 C20.2 41.2 17 40.3 16.8 38.8 Z"
          fill="none"
          stroke="#C2CCC7"
          strokeWidth="1.2"
        />
        <ellipse cx="24" cy="12" rx="9.5" ry="2.6" fill={topLight} stroke="#B8C3BD" strokeWidth="1" />
        {isCloud && (
          <path
            d="M17.5 11.4 Q20.5 9.2 24 10.6 Q27.5 9.2 30.5 11.4"
            fill="none"
            stroke="#F7FBF3"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
        <path d="M18.2 16 L19.2 36" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      </svg>
    );
  }

  if (tea.vesselStyle === 'chawan') {
    const isDarkBowl =
      tea.id === 'uji-matcha' ||
      tea.id === 'stone-milled-koicha' ||
      tea.id === 'kintsugi-matcha';
    const isHeritage = tea.id === 'classic-heritage-matcha';
    const isPumpkin = tea.id === 'pumpkin-spice-matcha';
    const isKintsugi = tea.id === 'kintsugi-matcha';

    const bowlBody =
      tea.id === 'uji-roasted-matcha'
        ? '#7B5440'
        : tea.id === 'sakura-matcha'
          ? '#F3E8E2'
          : isHeritage
            ? '#6D2F29'
            : isKintsugi
              ? '#232629'
              : tea.id === 'stone-milled-koicha'
                ? '#363A3E'
                : tea.id === 'uji-matcha'
                  ? '#2C3138'
                  : '#F2EFE6';

    const bowlStroke = isDarkBowl ? '#181B1E' : isHeritage ? '#4D1F1B' : '#CFCAC0';
    const rimFill = isDarkBowl ? '#353A40' : isHeritage ? '#7F3C35' : '#ECE7DC';
    const footFill = isHeritage ? '#D1A347' : isDarkBowl ? '#3E3A36' : '#C9A272';
    const bowlStripe =
      tea.id === 'uji-roasted-matcha'
        ? '#C49A6C'
        : tea.id === 'sakura-matcha'
          ? '#D88E99'
          : isHeritage
            ? '#B9873C'
            : isDarkBowl
              ? '#494F56'
              : '#4E823C';

    return (
      <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-hidden="true">
        <ellipse cx="24" cy="41" rx="11" ry="3" fill="#1F2823" opacity="0.12" />
        <path d="M17 36 L31 36 L29.5 40 L18.5 40 Z" fill={footFill} />
        <path
          d="M8 20 C8 32, 14 37, 24 37 C34 37, 40 32, 40 20 Z"
          fill={bowlBody}
          stroke={bowlStroke}
          strokeWidth="1.2"
        />
        {isKintsugi ? (
          <path
            d="M21 23 L23.5 27.5 L20.8 31.5 L24.5 36.2"
            fill="none"
            stroke="#E3B94E"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M9.5 23.5 Q24 27 38.5 23.5"
            fill="none"
            stroke={bowlStripe}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        )}
        <ellipse cx="24" cy="20" rx="16" ry="5.5" fill={rimFill} stroke={bowlStroke} strokeWidth="1" />
        <ellipse
          cx="24"
          cy="20"
          rx="13.5"
          ry="4.1"
          fill={isPumpkin && !locked ? '#4F8B3C' : liquidEdge}
        />
        <ellipse
          cx="24"
          cy="19.7"
          rx="11.5"
          ry="3.2"
          fill={isPumpkin && !locked ? '#E58A35' : liquid}
        />
        {isPumpkin && !locked && (
          <path
            d="M25 18.8 L37.5 14.2"
            stroke="#7A4421"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        <ellipse cx="21.5" cy="19.3" rx="4.5" ry="1.2" fill="#FFFFFF" opacity="0.32" />
      </svg>
    );
  }

  if (tea.vesselStyle === 'glass') {
    const showIce = tea.id === 'uji-shizuku-ice' || tea.id === 'fresh-lemon-tea';
    const showLemon = tea.id === 'fresh-lemon-tea';
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" aria-hidden="true">
        <ellipse cx="24" cy="42" rx="10" ry="2.6" fill="#1F2823" opacity="0.12" />
        <path
          d="M14 14 L34 14 L31.5 39 C31.3 40.5 28 41.5 24 41.5 C20 41.5 16.7 40.5 16.5 39 Z"
          fill="#F5F8F6"
          stroke="#C2CECA"
          strokeWidth="1.3"
        />
        <path
          d="M15.4 20 L32.6 20 L30.8 38.2 C30.6 39.2 27.6 40 24 40 C20.4 40 17.4 39.2 17.2 38.2 Z"
          fill={liquidEdge}
          opacity="0.92"
        />
        {showIce && (
          <g fill="#E5F4EC" opacity="0.58" stroke="#FFFFFF" strokeWidth="0.6">
            <rect x="18.5" y="21" width="5" height="5" rx="1" transform="rotate(-12 21 23.5)" />
            <rect x="24.5" y="22.5" width="4.8" height="4.8" rx="1" transform="rotate(14 26.9 24.9)" />
          </g>
        )}
        {showLemon && (
          <g>
            <circle cx="31" cy="14" r="5" fill="#F7D046" stroke="#DCA218" strokeWidth="0.8" />
            <circle cx="31" cy="14" r="3.6" fill="#FFF8DC" />
            <circle cx="31" cy="14" r="1.2" fill="#E8B525" />
            <line x1="31" y1="10.5" x2="31" y2="17.5" stroke="#E8B525" strokeWidth="0.6" />
            <line x1="27.5" y1="14" x2="34.5" y2="14" stroke="#E8B525" strokeWidth="0.6" />
          </g>
        )}
        <ellipse cx="24" cy="20" rx="8.6" ry="2.4" fill={liquid} />
        <ellipse cx="24" cy="14" rx="10" ry="2.8" fill="none" stroke="#B7C5C0" strokeWidth="1.3" />
        <path d="M18 17 L19.2 36" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" aria-hidden="true">
      <ellipse cx="24" cy="41.5" rx="10" ry="2.8" fill="#1F2823" opacity="0.12" />
      <path
        d="M13 14 L35 14 L33.5 37 C33.2 39.2 29 40.5 24 40.5 C19 40.5 14.8 39.2 14.5 37 Z"
        fill="#F4F1E8"
        stroke="#D0CCC0"
        strokeWidth="1.2"
      />
      <path
        d="M14.3 31.5 Q24 34 33.7 31.5"
        fill="none"
        stroke="#88B07B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <ellipse cx="24" cy="14" rx="11" ry="3.2" fill="#ECE8DC" stroke="#D0CCC0" strokeWidth="1.1" />
      <ellipse cx="24" cy="14.2" rx="9.2" ry="2.4" fill={liquidEdge} />
      <ellipse cx="24" cy="14" rx="7.6" ry="1.8" fill={liquid} />
    </svg>
  );
});

const MODAL_EASE = [0.16, 1, 0.3, 1] as const;

interface TeaRecipeRowProps {
  tea: TeaType;
  unlocked: boolean;
  hasEquipment: boolean;
  equipmentName: string;
  equipmentPrice: number;
  isSelected: boolean;
  isGuestMatch: boolean;
  isStarter: boolean;
  onSelectAndStart: (tea: TeaType) => void;
  onRequestBuyEquipment: (equipmentId: EquipmentId) => void;
}

const TeaRecipeRow: React.FC<TeaRecipeRowProps> = React.memo(
  ({
    tea,
    unlocked,
    hasEquipment,
    equipmentName,
    equipmentPrice,
    isSelected,
    isGuestMatch,
    isStarter,
    onSelectAndStart,
    onRequestBuyEquipment,
  }) => {
    const reward = getTeaRewardPreview(tea);
    const needsEquip = unlocked && !hasEquipment;

    return (
      <motion.button
        type="button"
        disabled={!unlocked}
        onClick={() => {
          if (needsEquip) {
            onRequestBuyEquipment(tea.equipmentId);
          } else {
            onSelectAndStart(tea);
          }
        }}
        whileTap={unlocked ? {scale: 0.98} : undefined}
        transition={{duration: 0.12}}
        style={{
          contain: 'layout style paint',
          contentVisibility: 'auto',
          containIntrinsicSize: 'auto 50px',
        }}
        className={`flex w-full items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition-colors ${
          !unlocked
            ? 'border-[#DCD9CE] bg-[#F2EFE6]/90 opacity-70 cursor-not-allowed'
            : needsEquip
              ? 'border-[#D5A35A]/60 bg-[#FFFDF7] hover:border-[#B87D2E]'
              : isGuestMatch
                ? 'border-[#2E6F40] bg-[#EFF6EE] hover:bg-[#E5F1E3]'
                : isSelected
                  ? 'border-[#4D9256] bg-[#F6FBF3]'
                  : 'border-[#1F2823]/12 bg-white hover:border-[#6EA86F] hover:bg-[#F9FCF7]'
        }`}
      >
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center [&>svg]:h-8 [&>svg]:w-8">
          <TeaVesselIcon tea={tea} locked={!unlocked} />
          {!unlocked && (
            <span className="absolute -bottom-0.5 -right-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#3A403B] text-white">
              <Lock className="h-2 w-2" aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 min-w-0">
            <p className="font-display text-[12px] font-bold text-[#224E2B] truncate">
              {tea.name}
            </p>
            {isGuestMatch && (
              <span className="shrink-0 rounded bg-[#2E6F40] px-1.5 py-0.5 text-[9px] font-semibold text-white leading-none">
                แขกสั่ง
              </span>
            )}
            {isStarter && !isGuestMatch && (
              <span className="shrink-0 rounded bg-[#E7F2E4] px-1.5 py-0.5 text-[9px] font-semibold text-[#2E6F40] leading-none">
                ชาเริ่มต้น
              </span>
            )}
          </div>
          <p className="text-[10px] text-[#646E66] truncate leading-tight">
            {!unlocked
              ? `Lv.${tea.unlockLevel}`
              : needsEquip
                ? `ต้องซื้อ: ${equipmentName}`
                : isStarter
                  ? `${tea.categoryLabel} · ไม่ต้องซื้ออุปกรณ์เพิ่ม`
                  : `${tea.categoryLabel} · ${tea.idealTempLabel}`}
          </p>
        </div>

        {needsEquip ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#9F6820] px-2 py-1 text-[10px] font-semibold text-white whitespace-nowrap">
            <ShoppingBag className="h-2.5 w-2.5" aria-hidden="true" />
            <span>{equipmentPrice}</span>
          </span>
        ) : (
          <div className="shrink-0 text-right font-mono-num">
            <span className="block text-[10.5px] font-bold text-[#2E6B38] leading-tight">
              +{reward.warmth}
            </span>
            <span className="block text-[9px] font-medium text-[#5B685E] leading-tight">
              +{reward.xp} XP
            </span>
          </div>
        )}
      </motion.button>
    );
  },
);

export const TeaSelectorModal: React.FC<TeaSelectorModalProps> = React.memo(
  ({
    playerLevel,
    selectedTeaId,
    categoryFilter,
    onCategoryChange,
    recommendedTeaIds,
    ownedEquipmentIds,
    coins,
    onRequestBuyEquipment,
    onOpenShop,
    onSelectAndStart,
    onClose,
  }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const activeCat =
      CATEGORIES.find((c) => c.id === categoryFilter) ?? CATEGORIES[0];

    const ownedSet = useMemo(
      () => new Set<EquipmentId>(ownedEquipmentIds),
      [ownedEquipmentIds],
    );

    const visibleTeas = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      const filtered = TEAS.filter((tea) => {
        if (categoryFilter !== 'all' && tea.category !== categoryFilter) {
          return false;
        }
        if (q) {
          return (
            tea.name.toLowerCase().includes(q) ||
            tea.categoryLabel.toLowerCase().includes(q) ||
            tea.id.toLowerCase().includes(q)
          );
        }
        return true;
      });
      // Float guest-ordered tea to the very top for instant 1-tap brewing
      return filtered.sort((a, b) => {
        const aMatch = recommendedTeaIds?.includes(a.id) ? 1 : 0;
        const bMatch = recommendedTeaIds?.includes(b.id) ? 1 : 0;
        if (aMatch !== bMatch) return bMatch - aMatch;
        const aUnlocked = isTeaUnlocked(a, playerLevel) ? 1 : 0;
        const bUnlocked = isTeaUnlocked(b, playerLevel) ? 1 : 0;
        if (aUnlocked !== bUnlocked) return bUnlocked - aUnlocked;
        return 0;
      });
    }, [categoryFilter, searchQuery, recommendedTeaIds, playerLevel]);

    return (
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        transition={{duration: 0.14, ease: 'easeOut'}}
        className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center p-2.5"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tea-selector-title"
          initial={{opacity: 0, scale: 0.95, y: 12}}
          animate={{opacity: 1, scale: 1, y: 0}}
          exit={{opacity: 0, scale: 0.96, y: 8}}
          transition={{duration: 0.18, ease: MODAL_EASE}}
          className="pointer-events-auto flex w-full max-w-[328px] sm:max-w-[348px] max-h-[76dvh] flex-col rounded-2xl border border-[#C5DCBA] bg-[#FDFCF7]/98 shadow-2xl overflow-hidden will-change-transform"
          style={{contain: 'layout style paint'}}
        >
          {/* Minimal Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 px-3 pt-2.5 pb-1.5">
            <h2
              id="tea-selector-title"
              className="font-display text-sm sm:text-[15px] font-bold text-[#255C2E] truncate"
            >
              {activeCat.modalTitle}
            </h2>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenShop}
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#B98532]/30 bg-[#FAF2E2] px-2 text-[10.5px] font-semibold text-[#7A5114] hover:bg-[#F3E5C8] whitespace-nowrap"
              >
                <ShoppingBag className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{coins}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="ซ่อนหน้าต่างเลือกชา"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#E6E4DD] text-[#2A312C] hover:bg-[#DAD7CE]"
              >
                <X className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact Search Bar */}
          <div className="shrink-0 px-3 pb-1.5">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#6C766E]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อชา..."
                aria-label="ค้นหาชื่อชา"
                className="h-8 w-full rounded-lg border border-[#1F2823]/14 bg-white pl-8 pr-7 text-[11.5px] text-[#1F2823] placeholder:text-[#7F8880] focus:border-[#2E6F40] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-2 text-[#6C766E] hover:text-[#1F2823]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Compact Category Strip */}
          <div className="flex shrink-0 items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-[#1F2823]/10 px-2.5 pb-1.5 touch-pan-x no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onCategoryChange(cat.id)}
                  className={`relative min-h-[26px] rounded-md px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#2E6F40] text-white font-semibold'
                      : 'text-[#4A534D] hover:bg-[#EAE6DC]/70'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Clean Compact Recipe List */}
          <div className="flex-1 min-h-0 overflow-y-auto px-2.5 pt-1.5 pb-2.5 space-y-1.5">
            {visibleTeas.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#6B746D]">
                ไม่พบเมนูชาที่ค้นหา
              </p>
            ) : (
              visibleTeas.map((tea) => {
                const unlocked = isTeaUnlocked(tea, playerLevel);
                const eqInfo = getEquipmentInfo(tea.equipmentId);
                const isStarter = tea.id === STARTER_TEA_ID;
                const hasEquipment = isStarter || ownedSet.has(tea.equipmentId);
                const isSelected = tea.id === selectedTeaId;
                const isGuestMatch =
                  unlocked &&
                  Boolean(recommendedTeaIds && recommendedTeaIds.includes(tea.id));
                return (
                  <TeaRecipeRow
                    key={tea.id}
                    tea={tea}
                    unlocked={unlocked}
                    hasEquipment={hasEquipment}
                    equipmentName={eqInfo.name}
                    equipmentPrice={eqInfo.price}
                    isSelected={isSelected}
                    isGuestMatch={isGuestMatch}
                    isStarter={isStarter}
                    onSelectAndStart={onSelectAndStart}
                    onRequestBuyEquipment={onRequestBuyEquipment}
                  />
                );
              })
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  },
);
