import React, {useEffect, useMemo, useRef, useState} from 'react';
import {motion} from 'motion/react';
import {
  Coins,
  Music,
  Pause,
  Play,
  Power,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {RADIO_PRICE} from '../data/teas';
import {GameSettings, MusicTrackId} from '../types/tea';
import {
  CHILL_MUSIC_TRACKS,
  RADIO_ADS,
  RadioAdState,
  soundEngine,
} from '../utils/soundEngine';

interface RadioModalProps {
  settings: GameSettings;
  coins: number;
  hasRadio: boolean;
  onSelectAudioSourceMode?: (mode: 'radio' | 'turntable') => void;
  onBuyRadio: () => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
}

const TAP_SPRING = {type: 'spring' as const, stiffness: 420, damping: 26};
const MODAL_EASE = [0.16, 1, 0.3, 1] as const;

const FM_FREQUENCIES = [
  '88.1',
  '89.7',
  '91.3',
  '92.9',
  '94.5',
  '96.1',
  '97.7',
  '99.3',
  '100.9',
  '102.5',
  '104.1',
  '105.7',
];

export const RadioModal: React.FC<RadioModalProps> = React.memo(
  ({
    settings,
    coins,
    hasRadio,
    onSelectAudioSourceMode,
    onBuyRadio,
    onUpdateSettings,
    onClose,
  }) => {
    const [adState, setAdState] = useState<RadioAdState>(() =>
      soundEngine.getRadioAdState(),
    );
    const lastPlayedTrackRef = useRef<MusicTrackId>(
      settings.musicTrack !== 'none'
        ? settings.musicTrack
        : 'just-the-two-of-us',
    );

    useEffect(() => {
      return soundEngine.subscribeRadioAdState(setAdState);
    }, []);

    const tracks = useMemo(
      () => CHILL_MUSIC_TRACKS.filter((t) => t.id !== 'none'),
      [],
    );

    const activeIdx = useMemo(
      () => tracks.findIndex((t) => t.id === settings.musicTrack),
      [tracks, settings.musicTrack],
    );
    const activeTrack = activeIdx >= 0 ? tracks[activeIdx] : null;
    const isPlayingRadio = hasRadio && activeTrack !== null;

    useEffect(() => {
      if (settings.musicTrack !== 'none') {
        lastPlayedTrackRef.current = settings.musicTrack;
      }
    }, [settings.musicTrack]);

    useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [onClose]);

    const handleToggleRadioPower = () => {
      if (!hasRadio) return;
      soundEngine.unlock();
      soundEngine.playTap();
      if (isPlayingRadio) {
        onUpdateSettings({musicTrack: 'none'});
      } else {
        onSelectAudioSourceMode?.('radio');
        onUpdateSettings({musicTrack: lastPlayedTrackRef.current});
      }
    };

    const handleStepRadio = (delta: -1 | 1) => {
      if (!hasRadio || tracks.length === 0) return;
      soundEngine.unlock();
      soundEngine.playTap();
      onSelectAudioSourceMode?.('radio');
      const baseIdx = activeIdx >= 0 ? activeIdx : 0;
      const nextIdx = (baseIdx + delta + tracks.length) % tracks.length;
      onUpdateSettings({musicTrack: tracks[nextIdx].id});
    };

    const needlePct =
      activeIdx >= 0 && tracks.length > 1
        ? 6 + (activeIdx / (tracks.length - 1)) * 88
        : 6;

    const activeFreq =
      activeIdx >= 0
        ? FM_FREQUENCIES[activeIdx] ?? (88.1 + activeIdx * 1.6).toFixed(1)
        : '--.-';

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
          aria-labelledby="radio-modal-title"
          initial={{opacity: 0, scale: 0.96, y: 12}}
          animate={{opacity: 1, scale: 1, y: 0}}
          exit={{opacity: 0, scale: 0.96, y: 8}}
          transition={{duration: 0.22, ease: MODAL_EASE}}
          onClick={(e) => e.stopPropagation()}
          style={{contain: 'layout style paint'}}
          className="flex w-full max-w-xl max-h-[85dvh] flex-col overflow-hidden rounded-2xl border-2 border-[#C8A66A] bg-[#FAF6EC] text-[#1F2823] shadow-2xl will-change-transform"
        >
          {/* Dedicated Vintage Wooden Radio Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#C8A66A]/45 bg-[#2B241E] px-3 py-2.5 sm:px-4 text-[#FAF6EC]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#C89D54]/22 text-[#F0C878] shrink-0">
                <Radio className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="radio-modal-title"
                  className="font-display text-sm sm:text-base font-bold tracking-tight truncate"
                >
                  วิทยุประจำเรือนชา
                </h2>
                <p className="text-[10.5px] text-[#D8CEBE] truncate">
                  {hasRadio
                    ? `คลื่นทั้งหมด ${tracks.length} สถานี · FM Stereo`
                    : `ยังไม่ได้ซื้อ · ราคา ${RADIO_PRICE} บาท`}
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
                aria-label="ปิดหน้าต่างวิทยุ"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#FAF6EC] hover:bg-white/20 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>

          {/* Unowned Radio Purchase Prompt */}
          {!hasRadio ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#C8A66A]/60 bg-[#2B241E] text-[#F0C878] shadow-md">
                <Radio className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="max-w-sm space-y-1">
                <h3 className="font-display text-base font-bold text-[#1F2823]">
                  ซื้อวิทยุไม้เรโทรเพื่อฟังเพลง
                </h3>
                <p className="text-xs text-[#5A655D]">
                  เมื่อซื้อวิทยุแล้ว วิทยุ 3 มิติจะตั้งอยู่บนเคาน์เตอร์ร้านและเปิดฟังได้ครบทั้ง{' '}
                  {tracks.length} สถานี พร้อมปุ่มวิทยุบนแถบด้านบน
                </p>
              </div>
              <motion.button
                type="button"
                disabled={coins < RADIO_PRICE}
                whileTap={coins >= RADIO_PRICE ? {scale: 0.96} : undefined}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playServeChime();
                  onBuyRadio();
                }}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-5 text-sm font-bold shadow-sm transition-colors ${
                  coins >= RADIO_PRICE
                    ? 'bg-[#2E6F40] text-white hover:bg-[#245732]'
                    : 'bg-[#DDD8CC] text-[#7D827B] cursor-not-allowed'
                }`}
              >
                <Coins className="h-4 w-4" aria-hidden="true" />
                <span>ซื้อวิทยุ · {RADIO_PRICE} บาท</span>
              </motion.button>
              {coins < RADIO_PRICE && (
                <p className="text-[11px] font-medium text-[#8C4539]">
                  เหรียญไม่พอ (ขาดอีก {RADIO_PRICE - coins} บาท)
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Illuminated FM Dial & Playback Deck */}
              <div className="shrink-0 space-y-2 border-b border-[#1F2823]/12 bg-[#F2EADA] p-3 sm:px-4">
                <div
                  className={`relative overflow-hidden rounded-xl border px-3 py-2 transition-colors ${
                    adState.activeAd
                      ? 'border-[#E6A340]/80 bg-[#4A2F13] text-[#FFF1CF]'
                      : isPlayingRadio
                        ? 'border-[#C89D54]/60 bg-[#3B2B1B] text-[#FCEEC8]'
                        : 'border-[#1F2823]/18 bg-[#2E2A26] text-[#B8B0A4]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs sm:text-sm font-bold truncate">
                        <Music
                          className={`h-3.5 w-3.5 shrink-0 ${
                            adState.activeAd
                              ? 'text-[#FFC966]'
                              : 'text-[#F2B85E]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {adState.activeAd
                            ? `โฆษณา: ${adState.activeAd.title}`
                            : activeTrack
                              ? activeTrack.title
                              : 'ปิดวิทยุชั่วคราว'}
                        </span>
                      </p>
                      <p className="text-[10px] opacity-80 truncate">
                        {adState.activeAd
                          ? adState.activeAd.subtitle
                          : activeTrack
                            ? activeTrack.subtitle
                            : 'กดปุ่มเปิดวิทยุ หรือเลือกสถานีด้านล่างเพื่อรับฟัง'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono-num text-[11px] font-bold ${
                        adState.activeAd
                          ? 'border-[#FFC966]/45 bg-[#D47A1A]/35 text-[#FFE5A8]'
                          : 'border-white/15 bg-black/25 text-[#F5C66D]'
                      }`}
                    >
                      {adState.activeAd ? 'โฆษณา' : `${activeFreq} FM`}
                    </span>
                  </div>

                  <div className="relative mt-2 h-4 rounded-md border border-white/10 bg-black/25 px-2">
                    <div className="flex h-full items-end justify-between pb-0.5 text-[8px] font-mono-num opacity-65">
                      <span>88</span>
                      <span>92</span>
                      <span>96</span>
                      <span>100</span>
                      <span>104</span>
                      <span>106</span>
                    </div>
                    <div
                      className={`absolute top-0 bottom-0 w-0.5 transition-all duration-200 ${
                        adState.activeAd
                          ? 'bg-[#FFC966]'
                          : isPlayingRadio
                            ? 'bg-[#E5593F]'
                            : 'bg-[#8F857A]'
                      }`}
                      style={{left: `${needlePct}%`}}
                    />
                  </div>
                </div>

                {/* Compact Ad Schedule Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-[#665947]">
                  <span className="truncate">
                    {adState.activeAd
                      ? 'จบโฆษณาแล้วจะเล่นเพลงถัดไปอัตโนมัติ'
                      : 'คั่นโฆษณาวิทยุทุก 2–4 เพลง (รอบที่ 4 มา 100%)'}
                  </span>
                  <span className="font-mono-num font-semibold text-[#8C5B1D] shrink-0">
                    {adState.activeAd
                      ? adState.activeAd.durationLabel
                      : `เพลงต่อเนื่อง ${adState.songsSinceLastAd}/4`}
                  </span>
                </div>

                {/* Controls + Volume */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={{scale: 0.92}}
                      onClick={() => handleStepRadio(-1)}
                      aria-label="เพลงก่อนหน้า"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1F2823]/15 bg-[#FAF9F6] text-[#1F2823] hover:bg-white"
                    >
                      <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{scale: 0.92}}
                      onClick={handleToggleRadioPower}
                      aria-label={isPlayingRadio ? 'หยุดเล่นเพลง' : 'เล่นเพลง'}
                      className="inline-flex h-8 min-w-[44px] items-center justify-center gap-1 rounded-xl bg-[#2E6F40] px-3 text-[11px] font-bold text-white hover:bg-[#245732]"
                    >
                      {isPlayingRadio ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>หยุด</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>เล่น</span>
                        </>
                      )}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{scale: 0.92}}
                      onClick={() => handleStepRadio(1)}
                      aria-label="เพลงถัดไป"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1F2823]/15 bg-[#FAF9F6] text-[#1F2823] hover:bg-white"
                    >
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  </div>

                  <div className="flex min-w-[140px] flex-1 items-center gap-2 max-w-[230px]">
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
                      id="radio-volume-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={settings.musicVolume}
                      disabled={settings.isMuted}
                      onChange={(e) => {
                        soundEngine.unlock();
                        onUpdateSettings({musicVolume: Number(e.target.value)});
                      }}
                      aria-label="ระดับเสียงวิทยุ"
                      className="h-2.5 w-full cursor-pointer accent-[#2E6F40] disabled:opacity-40"
                    />
                    <span className="w-8 text-right font-mono-num text-[10.5px] font-semibold text-[#2E6F40] shrink-0">
                      {settings.musicVolume}%
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleRadioPower}
                    aria-label={isPlayingRadio ? 'ปิดวิทยุ' : 'เปิดวิทยุ'}
                    className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-[10.5px] font-semibold ${
                      isPlayingRadio
                        ? 'border-[#2E6F40]/35 bg-[#E8F3E9] text-[#245732]'
                        : 'border-[#1F2823]/15 bg-white text-[#5A655D]'
                    }`}
                  >
                    <Power className="h-3 w-3" aria-hidden="true" />
                    <span>{isPlayingRadio ? 'เปิด' : 'ปิด'}</span>
                  </button>
                </div>
              </div>

              {/* Station List + Radio Sponsor Ads Strip */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {tracks.map((track, idx) => {
                    const active =
                      !adState.activeAd && settings.musicTrack === track.id;
                    const freq =
                      FM_FREQUENCIES[idx] ?? (88.1 + idx * 1.6).toFixed(1);
                    return (
                      <motion.button
                        key={track.id}
                        type="button"
                        whileTap={{scale: 0.97}}
                        transition={TAP_SPRING}
                        onClick={() => {
                          soundEngine.unlock();
                          soundEngine.playTap();
                          onSelectAudioSourceMode?.('radio');
                          onUpdateSettings({musicTrack: track.id});
                        }}
                        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? 'border-[#2E6F40] bg-[#E8F3E9] text-[#1F2823]'
                            : 'border-[#1F2823]/12 bg-white text-[#4A534D] hover:bg-[#F3EFE4]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`inline-flex h-7 w-10 shrink-0 items-center justify-center rounded-lg font-mono-num text-[10px] font-bold ${
                              active
                                ? 'bg-[#2E6F40] text-white'
                                : 'bg-[#ECE6D8] text-[#5A5042]'
                            }`}
                          >
                            {freq}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1F2823] truncate">
                              {track.title}
                            </p>
                            <p className="text-[10px] text-[#5A655D] truncate">
                              {track.subtitle}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-md px-1.5 py-0.5 font-mono-num text-[9.5px] font-semibold shrink-0 ${
                            active
                              ? 'bg-[#2E6F40] text-white'
                              : 'bg-[#E2DFD7] text-[#5A655D]'
                          }`}
                        >
                          {track.bpmLabel}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Radio Sponsor Ads Info Strip */}
                <div className="rounded-xl border border-[#C89D54]/35 bg-[#F5EFE0] p-2.5">
                  <p className="text-[10.5px] font-bold text-[#6B5434]">
                    โฆษณาคั่นรายการวิทยุ ({RADIO_ADS.length} ตัว)
                  </p>
                  <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {RADIO_ADS.map((ad) => {
                      const playingNow = adState.activeAd?.id === ad.id;
                      return (
                        <div
                          key={ad.id}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-[10px] ${
                            playingNow
                              ? 'border-[#C9822B] bg-[#FFF4DC] text-[#5C3A0E]'
                              : 'border-[#1F2823]/10 bg-white/80 text-[#4A534D]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{ad.title}</p>
                            <p className="text-[9px] opacity-75 truncate">
                              {ad.subtitle}
                            </p>
                          </div>
                          <span className="rounded bg-[#E7DFCD] px-1.5 py-0.5 font-mono-num text-[9px] font-bold text-[#5C492E] shrink-0">
                            {playingNow ? 'กำลังออกอากาศ' : ad.durationLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    );
  },
);
