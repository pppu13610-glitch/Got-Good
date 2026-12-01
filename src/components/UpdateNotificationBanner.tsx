import React from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, Download, RefreshCw, Sparkles, X} from 'lucide-react';
import {CURRENT_APP_VERSION} from '../data/changelog';
import {CREATOR_GITHUB_USERNAME} from '../utils/security';
import {UpdateCheckResult} from '../utils/appUpdater';
import {soundEngine} from '../utils/soundEngine';

interface UpdateNotificationBannerProps {
  updateResult: UpdateCheckResult | null;
  onOpenUpdateScreen: () => void;
  onApplyUpdate: () => Promise<void>;
  isApplying: boolean;
  onDismiss: () => void;
}

const TAP_SPRING = {type: 'spring' as const, stiffness: 420, damping: 26};

export const UpdateNotificationBanner: React.FC<UpdateNotificationBannerProps> = ({
  updateResult,
  onOpenUpdateScreen,
  onApplyUpdate,
  isApplying,
  onDismiss,
}) => {
  if (!updateResult || updateResult.status !== 'update-ready') {
    return null;
  }

  const newVer = updateResult.latestVersion;
  const isFromGithub = updateResult.checkedFromGithub || updateResult.sourceLabel.includes('GitHub');

  return (
    <AnimatePresence>
      <motion.div
        role="alert"
        aria-live="polite"
        initial={{opacity: 0, y: -24, scale: 0.96}}
        animate={{opacity: 1, y: 0, scale: 1}}
        exit={{opacity: 0, y: -20, scale: 0.96}}
        transition={{type: 'spring', stiffness: 380, damping: 28}}
        className="pointer-events-auto fixed top-2.5 sm:top-3.5 left-1/2 -translate-x-1/2 z-50 flex w-[calc(100vw-1.25rem)] max-w-xl flex-col gap-2 rounded-2xl border-2 border-[#2E6F40]/35 bg-[#FAF8F3]/96 p-3 sm:p-3.5 text-[#1F2823] shadow-2xl backdrop-blur-md safe-pt"
        style={{contain: 'layout style paint'}}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E6F40] text-white shrink-0 shadow-xs">
              <Sparkles className="h-5 w-5 animate-pulse" aria-hidden="true" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E58235] opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#E58235]" />
              </span>
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-[#2E6F40] px-2 py-0.5 font-mono-num text-[11px] font-bold text-white tracking-wide">
                  v{newVer} ใหม่
                </span>
                <span className="text-[11px] font-medium text-[#4D6254]">
                  {isFromGithub
                    ? `ตรวจพบจากบัญชี @${CREATOR_GITHUB_USERNAME}`
                    : 'อัปเดตเวอร์ชั่นใหม่พร้อมใช้งาน'}
                </span>
              </div>

              <h4 className="mt-0.5 font-display text-sm sm:text-base font-bold text-[#1F2823] truncate">
                {updateResult.remoteManifest?.releaseTitle ||
                  `อัปเดตเวอร์ชั่น ${newVer} จาก ${CREATOR_GITHUB_USERNAME}`}
              </h4>

              <p className="mt-0.5 text-[11px] text-[#5A655D] line-clamp-2">
                {updateResult.analysis?.comparisonSummary ||
                  `พบเวอร์ชั่นใหม่ v${newVer} (ในเครื่อง: v${CURRENT_APP_VERSION}) แตะเพื่ออัปเดตขึ้นสู่ตัวแอปทันที`}
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{scale: 0.9}}
            transition={TAP_SPRING}
            onClick={() => {
              soundEngine.playTap();
              onDismiss();
            }}
            aria-label="ปิดการแจ้งเตือนอัปเดต"
            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[#1F2823]/10 bg-white/80 text-[#5A655D] hover:bg-[#EFECE4] hover:text-[#1F2823] shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>

        {/* Action Buttons Row */}
        <div className="flex items-center justify-end gap-2 border-t border-[#1F2823]/8 pt-2">
          <motion.button
            type="button"
            whileTap={{scale: 0.94}}
            transition={TAP_SPRING}
            onClick={() => {
              soundEngine.playTap();
              onOpenUpdateScreen();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#1F2823]/12 bg-white px-3 text-xs font-semibold text-[#36423A] hover:bg-[#EFECE4]"
          >
            <span>ดูรายละเอียด</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.button>

          <motion.button
            type="button"
            disabled={isApplying}
            whileTap={{scale: 0.94}}
            transition={TAP_SPRING}
            onClick={() => {
              soundEngine.playTap();
              void onApplyUpdate();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#2E6F40] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#235832] disabled:opacity-60"
          >
            {isApplying ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>กำลังนำเวอร์ชั่นใหม่ขึ้นแอป...</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>อัปเดตขึ้นแอปทันที (v{newVer})</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
