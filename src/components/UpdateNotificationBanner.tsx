import React from 'react';
import {motion} from 'motion/react';
import {ArrowRight, Download, RefreshCw, Sparkles, X} from 'lucide-react';
import {CURRENT_APP_VERSION} from '../data/changelog';
import {UpdateCheckResult} from '../utils/appUpdater';
import {CREATOR_GITHUB_USERNAME} from '../utils/security';
import {soundEngine} from '../utils/soundEngine';

interface UpdateNotificationBannerProps {
  updateResult: UpdateCheckResult;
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
  const newVer = updateResult.latestVersion;
  const ghDetails = updateResult.githubAccountDetails;
  const isFromGithub =
    Boolean(ghDetails?.hasNewVersion) ||
    updateResult.checkedFromGithub ||
    updateResult.sourceLabel.includes('GitHub');

  return (
    <motion.div
      role="alert"
      aria-live="polite"
      initial={{opacity: 0, y: -24, scale: 0.96}}
      animate={{opacity: 1, y: 0, scale: 1}}
      exit={{opacity: 0, y: -20, scale: 0.96}}
      transition={{type: 'spring', stiffness: 380, damping: 28}}
      className="pointer-events-auto fixed top-2.5 sm:top-3.5 left-1/2 -translate-x-1/2 z-50 flex w-[calc(100vw-1.25rem)] max-w-lg flex-col gap-2 rounded-2xl border-2 border-[#2E6F40]/40 bg-[#FAF8F3]/97 p-3 text-[#1F2823] shadow-2xl safe-pt"
      style={{contain: 'layout style paint'}}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#2E6F40] text-white shrink-0 shadow-xs">
            <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E58235] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#E58235]" />
            </span>
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-[#2E6F40] px-1.5 py-0.5 font-mono-num text-[10.5px] font-bold text-white tracking-wide">
                v{newVer} ใหม่
              </span>
              <span className="text-[11px] font-semibold text-[#2E6F40]">
                {isFromGithub
                  ? `พบเวอร์ชั่นใหม่ที่ @${CREATOR_GITHUB_USERNAME}`
                  : 'พบอัปเดตเวอร์ชั่นใหม่'}
              </span>
            </div>

            <h4 className="mt-0.5 font-display text-xs sm:text-sm font-bold text-[#1F2823] truncate">
              {updateResult.remoteManifest?.releaseTitle ||
                `อัปเดตเวอร์ชั่น ${newVer} จาก ${CREATOR_GITHUB_USERNAME}`}
            </h4>

            <p className="mt-0.5 text-[10.5px] sm:text-[11px] text-[#5A655D] line-clamp-2 leading-snug">
              {updateResult.analysis?.comparisonSummary ||
                `เวอร์ชั่นในเครื่อง v${CURRENT_APP_VERSION} → เวอร์ชั่นใหม่ v${newVer} พร้อมอัปเดตขึ้นแอปทันที`}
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
          className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-lg border border-[#1F2823]/10 bg-white/90 text-[#5A655D] hover:bg-[#EFECE4] hover:text-[#1F2823] shrink-0"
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
          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#1F2823]/12 bg-white px-2.5 text-[11px] font-semibold text-[#36423A] hover:bg-[#EFECE4] whitespace-nowrap"
        >
          <span>หน้าอัปเดต</span>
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
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#2E6F40] px-3.5 text-[11px] font-bold text-white shadow-sm hover:bg-[#235832] disabled:opacity-60 whitespace-nowrap"
        >
          {isApplying ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>กำลังอัปเดต...</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>อัปเดตขึ้นแอป (v{newVer})</span>
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
};
