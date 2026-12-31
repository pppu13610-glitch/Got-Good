import React, {useEffect, useMemo, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {
  Check,
  Coins,
  Disc3,
  Lock,
  Package,
  Pause,
  Play,
  ShoppingBag,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  RECORD_PLAYER_PRICE,
  VINYL_PACK_PRICE,
  VINYL_PACK_TRACK_IDS,
  VINYL_SINGLE_PRICE,
} from '../data/teas';
import {GameSettings, MusicTrackId} from '../types/tea';
import {CHILL_MUSIC_TRACKS, soundEngine} from '../utils/soundEngine';

export type TurntableModalTab = 'player' | 'shop';

interface TurntableModalProps {
  settings: GameSettings;
  coins: number;
  hasRecordPlayer: boolean;
  hasVinylPack: boolean;
  ownedVinylTrackIds: MusicTrackId[];
  initialTab?: TurntableModalTab;
  onSelectAudioSourceMode?: (mode: 'radio' | 'turntable') => void;
  onBuyRecordPlayer: () => void;
  onBuyVinylPack: () => void;
  onBuyVinylTrack: (trackId: MusicTrackId) => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
}

const TAP_SPRING = {type: 'spring' as const, stiffness: 420, damping: 26};
const MODAL_EASE = [0.16, 1, 0.3, 1] as const;

export const TurntableModal: React.FC<TurntableModalProps> = React.memo(
  ({
    settings,
    coins,
    hasRecordPlayer,
    hasVinylPack,
    ownedVinylTrackIds,
    initialTab = 'player',
    onSelectAudioSourceMode,
    onBuyRecordPlayer,
    onBuyVinylPack,
    onBuyVinylTrack,
    onUpdateSettings,
    onClose,
  }) => {
    const [tab, setTab] = useState<TurntableModalTab>(initialTab);
    const lastPlayedTrackRef = useRef<MusicTrackId>(
      settings.musicTrack !== 'none'
        ? settings.musicTrack
        : 'just-the-two-of-us',
    );

    useEffect(() => {
      setTab(initialTab);
    }, [initialTab]);

    const tracks = useMemo(
      () => CHILL_MUSIC_TRACKS.filter((t) => t.id !== 'none'),
      [],
    );

    const ownedVinylTracks = useMemo(
      () => tracks.filter((t) => ownedVinylTrackIds.includes(t.id)),
      [tracks, ownedVinylTrackIds],
    );

    const activeTrack = useMemo(
      () => tracks.find((t) => t.id === settings.musicTrack) ?? null,
      [tracks, settings.musicTrack],
    );

    const isPlayingVinyl =
      hasRecordPlayer &&
      activeTrack !== null &&
      ownedVinylTrackIds.includes(activeTrack.id);

    const packTrackNames = useMemo(
      () =>
        VINYL_PACK_TRACK_IDS.map(
          (id) => tracks.find((t) => t.id === id)?.title ?? id,
        ),
      [tracks],
    );

    const allPackTracksOwned = useMemo(
      () => VINYL_PACK_TRACK_IDS.every((id) => ownedVinylTrackIds.includes(id)),
      [ownedVinylTrackIds],
    );

    useEffect(() => {
      if (
        settings.musicTrack !== 'none' &&
        ownedVinylTrackIds.includes(settings.musicTrack)
      ) {
        lastPlayedTrackRef.current = settings.musicTrack;
      }
    }, [settings.musicTrack, ownedVinylTrackIds]);

    useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    const handleToggleVinylPower = () => {
      if (!hasRecordPlayer || ownedVinylTracks.length === 0) return;
      soundEngine.unlock();
      soundEngine.playTap();
      if (isPlayingVinyl) {
        onUpdateSettings({musicTrack: 'none'});
      } else {
        onSelectAudioSourceMode?.('turntable');
        const preferred = ownedVinylTracks.find(
          (t) => t.id === lastPlayedTrackRef.current,
        );
        onUpdateSettings({musicTrack: (preferred ?? ownedVinylTracks[0]).id});
      }
    };

    const handleStepVinyl = (delta: -1 | 1) => {
      if (!hasRecordPlayer || ownedVinylTracks.length === 0) return;
      soundEngine.unlock();
      soundEngine.playTap();
      onSelectAudioSourceMode?.('turntable');
      const curIdx = ownedVinylTracks.findIndex(
        (t) => t.id === settings.musicTrack,
      );
      const baseIdx = curIdx >= 0 ? curIdx : 0;
      const nextIdx =
        (baseIdx + delta + ownedVinylTracks.length) % ownedVinylTracks.length;
      onUpdateSettings({musicTrack: ownedVinylTracks[nextIdx].id});
    };

    return (
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        exit={{opacity: 0}}
        transition={{duration: 0.16, ease: 'easeOut'}}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/52 p-2.5 sm:p-4 select-none"
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="turntable-modal-title"
          initial={{opacity: 0, scale: 0.96, y: 12}}
          animate={{opacity: 1, scale: 1, y: 0}}
          exit={{opacity: 0, scale: 0.96, y: 8}}
          transition={{duration: 0.22, ease: MODAL_EASE}}
          onClick={(e) => e.stopPropagation()}
          style={{contain: 'layout style paint'}}
          className="flex w-full max-w-xl max-h-[85dvh] flex-col overflow-hidden rounded-2xl border-2 border-[#B8925A] bg-[#FAF6EC] text-[#1F2823] shadow-2xl will-change-transform"
        >
          {/* Dedicated Turntable Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#B8925A]/45 bg-[#231D18] px-3 py-2.5 sm:px-4 text-[#FAF6EC]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#C89D54]/22 text-[#F0C878] shrink-0">
                {tab === 'player' ? (
                  <Disc3 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <h2
                  id="turntable-modal-title"
                  className="font-display text-sm sm:text-base font-bold tracking-tight truncate"
                >
                  {tab === 'player'
                    ? 'เครื่องเล่นแผ่นเสียง'
                    : 'ร้านแผ่นเสียงเพลง'}
                </h2>
                <p className="text-[10.5px] text-[#D8CEBE] truncate">
                  {tab === 'player'
                    ? hasRecordPlayer
                      ? `มีแผ่นเสียง ${ownedVinylTracks.length}/${tracks.length} แผ่น · ฟังเพลินไม่มีโฆษณาคั่น`
                      : `ยังไม่ได้ซื้อ · ราคา ${RECORD_PLAYER_PRICE} บาท`
                    : `แพ็คคุ้มค่า ${VINYL_PACK_PRICE}฿ · แผ่นเดี่ยว ${VINYL_SINGLE_PRICE}฿/แผ่น`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-xl border border-[#F0C878]/35 bg-[#C89D54]/20 px-2.5 py-1 text-[11px] font-bold text-[#FCEEC8]">
                <Coins className="h-3.5 w-3.5 text-[#F0C878]" aria-hidden="true" />
                <span className="font-mono-num">{coins}</span>
              </span>

              <motion.button
                type="button"
                whileTap={{scale: 0.92}}
                transition={TAP_SPRING}
                onClick={() => {
                  soundEngine.playTap();
                  onClose();
                }}
                aria-label="ปิดเครื่องเล่นแผ่นเสียง"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#FAF6EC] hover:bg-white/20 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>

          {/* 2-Tab Bar strictly for Turntable & Vinyl Shop */}
          <div className="flex shrink-0 items-center gap-1 border-b border-[#1F2823]/12 bg-[#ECE6D8] p-1.5">
            {(
              [
                {
                  id: 'player' as const,
                  label: 'เครื่องเล่นแผ่นเสียง',
                  badge: hasRecordPlayer
                    ? `${ownedVinylTracks.length}/${tracks.length}`
                    : `${RECORD_PLAYER_PRICE}฿`,
                  icon: (
                    <Disc3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ),
                },
                {
                  id: 'shop' as const,
                  label: 'ร้านแผ่นเสียง',
                  badge: `${VINYL_SINGLE_PRICE}฿+`,
                  icon: (
                    <ShoppingBag
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  ),
                },
              ]
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playTap();
                    setTab(item.id);
                  }}
                  className={`flex flex-1 min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] sm:text-xs font-bold transition-colors ${
                    active
                      ? 'bg-[#231D18] text-[#FCEEC8] shadow-xs'
                      : 'bg-transparent text-[#4B443B] hover:bg-white/60'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono-num text-[9.5px] font-semibold shrink-0 ${
                      active
                        ? 'bg-[#C89D54]/30 text-[#FCEEC8]'
                        : 'bg-[#DDD5C4] text-[#5C5347]'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: TURNTABLE PLAYER */}
          {tab === 'player' && !hasRecordPlayer && (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#C8A66A]/60 bg-[#231D18] text-[#F0C878] shadow-md">
                <Disc3 className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="max-w-sm space-y-1">
                <h3 className="font-display text-base font-bold text-[#1F2823]">
                  ซื้อเครื่องเล่นแผ่นเสียง (Turntable)
                </h3>
                <p className="text-xs text-[#5A655D]">
                  วางเครื่องเล่นแผ่นเสียงไม้สุดคลาสสิกบนฝั่งซ้ายของเคาน์เตอร์ แผ่นเสียงจะหมุนจริงและเข็มเล่นจะวางลงเมื่อเปิดเพลงจากแผ่นที่คุณซื้อไว้ (ไม่มีโฆษณาคั่น)
                </p>
              </div>
              <motion.button
                type="button"
                disabled={coins < RECORD_PLAYER_PRICE}
                whileTap={
                  coins >= RECORD_PLAYER_PRICE ? {scale: 0.96} : undefined
                }
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playServeChime();
                  onBuyRecordPlayer();
                }}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-5 text-sm font-bold shadow-sm transition-colors ${
                  coins >= RECORD_PLAYER_PRICE
                    ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                    : 'bg-[#DDD8CC] text-[#7D827B] cursor-not-allowed'
                }`}
              >
                <Coins className="h-4 w-4" aria-hidden="true" />
                <span>ซื้อเครื่องเล่นแผ่นเสียง · {RECORD_PLAYER_PRICE} บาท</span>
              </motion.button>
              {coins < RECORD_PLAYER_PRICE && (
                <p className="text-[11px] font-medium text-[#8C4539]">
                  เหรียญไม่พอ (ขาดอีก {RECORD_PLAYER_PRICE - coins} บาท)
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setTab('shop');
                }}
                className="text-[11px] font-semibold text-[#2E6F40] underline underline-offset-2"
              >
                ไปเลือกซื้อแพ็คแผ่นเสียง / แผ่นเดี่ยว
              </button>
            </div>
          )}

          {tab === 'player' && hasRecordPlayer && (
            <>
              <div className="shrink-0 space-y-2.5 border-b border-[#1F2823]/12 bg-[#F2EADA] p-3 sm:px-4">
                <div className="flex items-center gap-3 rounded-xl border border-[#C89D54]/50 bg-[#2E251E] p-3 text-[#FCEEC8]">
                  <motion.div
                    animate={isPlayingVinyl ? {rotate: 360} : {rotate: 0}}
                    transition={
                      isPlayingVinyl
                        ? {repeat: Infinity, duration: 4.5, ease: 'linear'}
                        : {duration: 0.25}
                    }
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#C89D54]/70 bg-[#141414]"
                  >
                    <Disc3
                      className={`h-7 w-7 ${
                        isPlayingVinyl ? 'text-[#F0C878]' : 'text-[#8F857A]'
                      }`}
                      aria-hidden="true"
                    />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold truncate">
                      {isPlayingVinyl && activeTrack
                        ? activeTrack.title
                        : ownedVinylTracks.length === 0
                          ? 'ยังไม่มีแผ่นเสียงในคอลเลกชัน'
                          : 'หยุดหมุนแผ่นเสียงชั่วคราว'}
                    </p>
                    <p className="text-[10px] text-[#D8CEBE] truncate">
                      {isPlayingVinyl && activeTrack
                        ? `${activeTrack.subtitle} · ไม่มีโฆษณาคั่น`
                        : ownedVinylTracks.length === 0
                          ? 'ไปที่แท็บ “ร้านแผ่นเสียง” เพื่อซื้อแพ็ค 250฿ หรือแผ่นเดี่ยว 150฿'
                          : 'เลือกแผ่นเสียงด้านล่างหรือกดเล่นเพื่อหมุนแผ่น'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      disabled={ownedVinylTracks.length === 0}
                      whileTap={{scale: 0.92}}
                      onClick={() => handleStepVinyl(-1)}
                      aria-label="แผ่นก่อนหน้า"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1F2823]/15 bg-[#FAF9F6] text-[#1F2823] disabled:opacity-40"
                    >
                      <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                    <motion.button
                      type="button"
                      disabled={ownedVinylTracks.length === 0}
                      whileTap={{scale: 0.92}}
                      onClick={handleToggleVinylPower}
                      className="inline-flex h-8 min-w-[44px] items-center justify-center gap-1 rounded-xl bg-[#2E6F40] px-3 text-[11px] font-bold text-white disabled:opacity-40"
                    >
                      {isPlayingVinyl ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>หยุด</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>เล่นแผ่น</span>
                        </>
                      )}
                    </motion.button>
                    <motion.button
                      type="button"
                      disabled={ownedVinylTracks.length === 0}
                      whileTap={{scale: 0.92}}
                      onClick={() => handleStepVinyl(1)}
                      aria-label="แผ่นถัดไป"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1F2823]/15 bg-[#FAF9F6] text-[#1F2823] disabled:opacity-40"
                    >
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  </div>

                  <div className="flex min-w-[130px] flex-1 items-center gap-2 max-w-[210px]">
                    {settings.isMuted || settings.musicVolume === 0 ? (
                      <VolumeX
                        className="h-4 w-4 shrink-0 text-[#6A736C]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Volume2
                        className="h-4 w-4 shrink-0 text-[#2E6F40]"
                        aria-hidden="true"
                      />
                    )}
                    <input
                      id="turntable-volume-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={settings.musicVolume}
                      disabled={settings.isMuted}
                      onChange={(e) => {
                        soundEngine.unlock();
                        onUpdateSettings({musicVolume: Number(e.target.value)});
                      }}
                      aria-label="ระดับเสียงแผ่นเสียง"
                      className="h-2.5 w-full cursor-pointer accent-[#2E6F40] disabled:opacity-40"
                    />
                    <span className="w-8 text-right font-mono-num text-[10.5px] font-semibold text-[#2E6F40] shrink-0">
                      {settings.musicVolume}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 sm:p-4">
                {ownedVinylTracks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                    <Lock className="h-7 w-7 text-[#8F857A]" aria-hidden="true" />
                    <p className="text-xs font-semibold text-[#4A534D]">
                      ยังไม่มีแผ่นเสียงที่ซื้อไว้
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playTap();
                        setTab('shop');
                      }}
                      className="rounded-xl bg-[#2E6F40] px-4 py-2 text-xs font-bold text-white"
                    >
                      เปิดร้านแผ่นเสียง
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {ownedVinylTracks.map((track) => {
                      const active = settings.musicTrack === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => {
                            soundEngine.unlock();
                            soundEngine.playTap();
                            onSelectAudioSourceMode?.('turntable');
                            onUpdateSettings({musicTrack: track.id});
                          }}
                          className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                            active
                              ? 'border-[#2E6F40] bg-[#E8F3E9]'
                              : 'border-[#1F2823]/12 bg-white hover:bg-[#F3EFE4]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <Disc3
                              className={`h-5 w-5 shrink-0 ${
                                active ? 'text-[#2E6F40]' : 'text-[#5A5042]'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#1F2823] truncate">
                                {track.title}
                              </p>
                              <p className="text-[10px] text-[#5A655D] truncate">
                                {track.subtitle}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-md bg-[#E2DFD7] px-1.5 py-0.5 font-mono-num text-[9.5px] font-semibold text-[#5A655D] shrink-0">
                            {track.bpmLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: VINYL RECORD SHOP */}
          {tab === 'shop' && (
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
              {/* Featured Vinyl Pack (3 tracks for 250) */}
              <div className="rounded-2xl border-2 border-[#C89D54] bg-[#FFF8E6] p-3">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#9B5B3F] text-[#FCEEC8]">
                      <Package className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xs sm:text-sm font-bold text-[#1F2823]">
                        แพ็คแผ่นเสียงรวม 3 เพลงสุดคุ้ม
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#6B5434] leading-snug">
                        {packTrackNames.join(' · ')}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-[#2E6F40]">
                        ประหยัดกว่าซื้อแยก (ปกติ {VINYL_SINGLE_PRICE * 3}฿ →{' '}
                        {VINYL_PACK_PRICE}฿)
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {hasVinylPack || allPackTracksOwned ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#2E6F40]/15 px-2.5 py-1.5 text-[10.5px] font-bold text-[#255C34]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>มีครบ</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < VINYL_PACK_PRICE}
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playServeChime();
                          onBuyVinylPack();
                        }}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-3 text-[11px] font-bold active:scale-95 ${
                          coins >= VINYL_PACK_PRICE
                            ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                            : 'bg-[#E5E2D9] text-[#858B84] cursor-not-allowed'
                        }`}
                      >
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="font-mono-num">{VINYL_PACK_PRICE}</span>
                        <span>ซื้อ</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Single Vinyl Records (150 each) */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[#4A534D]">
                  แผ่นเสียงแยกเดี่ยว ({VINYL_SINGLE_PRICE} บาท / แผ่น)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {tracks.map((track) => {
                    const owned = ownedVinylTrackIds.includes(track.id);
                    const isPlaying =
                      hasRecordPlayer &&
                      owned &&
                      settings.musicTrack === track.id;
                    const affordable = coins >= VINYL_SINGLE_PRICE;
                    return (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-2 ${
                          owned
                            ? 'border-[#B9D8B2] bg-[#F5FAF2]'
                            : 'border-[#1F2823]/12 bg-white'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <Disc3
                            className={`h-6 w-6 shrink-0 ${
                              owned ? 'text-[#2E6F40]' : 'text-[#5A5042]'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-[11.5px] font-semibold text-[#1F2823] truncate">
                              {track.title}
                            </p>
                            <p className="text-[9.5px] text-[#5A655D] truncate">
                              {track.bpmLabel}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {owned ? (
                            hasRecordPlayer ? (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.unlock();
                                  soundEngine.playTap();
                                  onSelectAudioSourceMode?.('turntable');
                                  onUpdateSettings({
                                    musicTrack: isPlaying ? 'none' : track.id,
                                  });
                                }}
                                className={`inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-bold ${
                                  isPlaying
                                    ? 'bg-[#2E6F40] text-white'
                                    : 'bg-[#2E6F40]/12 text-[#255C34]'
                                }`}
                              >
                                {isPlaying ? (
                                  <>
                                    <Pause className="h-3 w-3" aria-hidden="true" />
                                    <span>กำลังเล่น</span>
                                  </>
                                ) : (
                                  <>
                                    <Play className="h-3 w-3" aria-hidden="true" />
                                    <span>เล่น</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#2E6F40]/12 px-2 py-1 text-[10px] font-bold text-[#255C34]">
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>มีแล้ว</span>
                              </span>
                            )
                          ) : (
                            <button
                              type="button"
                              disabled={!affordable}
                              onClick={() => {
                                soundEngine.unlock();
                                soundEngine.playServeChime();
                                onBuyVinylTrack(track.id);
                              }}
                              className={`inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[10.5px] font-bold active:scale-95 ${
                                affordable
                                  ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                                  : 'bg-[#E5E2D9] text-[#858B84] cursor-not-allowed'
                              }`}
                            >
                              <Coins className="h-3 w-3" aria-hidden="true" />
                              <span className="font-mono-num">
                                {VINYL_SINGLE_PRICE}
                              </span>
                              <span>ซื้อ</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    );
  },
);
