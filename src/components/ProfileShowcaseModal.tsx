import {
  Briefcase,
  Heart,
  Pencil,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProfileAccentTheme, PublicProfile } from '../types/profile';
import {
  CREATOR_BANNER_GIF_URL,
  DEFAULT_PUBLIC_USER_AVATAR_URL,
} from '../utils/creator';
import {
  formatKhmerLastSeen,
  isProfileOnlineNow,
  subscribeProfileLikes,
  toggleProfileLike,
} from '../utils/firestoreProfiles';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileShowcaseModalProps {
  profile: PublicProfile | null;
  currentUid: string | null;
  ownerPhotoURL?: string | null;
  onClose: () => void;
  onEditOwnProfile: () => void;
}

const BANNER_CLASSES: Record<ProfileAccentTheme, string> = {
  blue: 'from-blue-600/25 via-sky-500/10 to-transparent',
  emerald: 'from-emerald-600/25 via-teal-500/10 to-transparent',
  indigo: 'from-indigo-600/25 via-violet-500/10 to-transparent',
  rose: 'from-rose-600/25 via-pink-500/10 to-transparent',
  amber: 'from-amber-500/25 via-orange-400/10 to-transparent',
  gold: 'from-amber-500/30 via-blue-500/20 to-indigo-500/15',
};

const PRESENCE_LABELS = {
  online: 'កំពុងសកម្ម',
  busy: 'កំពុងរវល់',
  away: 'សម្រាកបន្តិច',
} as const;

export function ProfileShowcaseModal({
  profile,
  currentUid,
  ownerPhotoURL,
  onClose,
  onEditOwnProfile,
}: ProfileShowcaseModalProps) {
  const [likesCount, setLikesCount] = useState(0);
  const [likedByMe, setLikedByMe] = useState(false);
  const [isTogglingLike, setIsTogglingLike] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [profile, onClose]);

  useEffect(() => {
    if (!profile) {
      setLikesCount(0);
      setLikedByMe(false);
      return;
    }

    const unsubscribe = subscribeProfileLikes(
      profile.uid,
      currentUid,
      (info) => {
        setLikesCount(info.count);
        setLikedByMe(info.likedByMe);
      },
      () => {
        setLikesCount(0);
        setLikedByMe(false);
      }
    );

    return () => unsubscribe();
  }, [profile, currentUid]);

  if (!profile) return null;

  const isOnline = isProfileOnlineNow(profile.lastSeenAtISO);
  const isSelf = currentUid === profile.uid;
  const presenceLabel = isOnline
    ? PRESENCE_LABELS[profile.presenceStatus]
    : formatKhmerLastSeen(profile.lastSeenAtISO);

  const handleToggleLike = async () => {
    if (!currentUid || isTogglingLike) return;
    setIsTogglingLike(true);
    try {
      await toggleProfileLike(profile.uid, currentUid, likedByMe);
    } catch {
      // Handled by Firestore error logger
    } finally {
      setIsTogglingLike(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-showcase-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full sm:max-w-md max-h-[88dvh] rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden animate-sheet-up ${
          profile.isCreator
            ? 'p-[1.5px] bg-amber-300/60 dark:bg-indigo-500/40'
            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overscroll-contain'
        }`}
      >
        {profile.isCreator && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-140%] animate-perimeter-orbit-slow"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(245, 158, 11, 0.95) 26deg, rgba(254, 243, 199, 1) 48deg, rgba(56, 189, 248, 0.9) 78deg, transparent 125deg, transparent 180deg, rgba(56, 189, 248, 0.78) 210deg, rgba(251, 191, 36, 0.95) 246deg, rgba(254, 243, 199, 1) 268deg, transparent 315deg)',
            }}
          />
        )}
        <div
          className={
            profile.isCreator
              ? 'relative z-10 w-full bg-white dark:bg-slate-900 rounded-t-[calc(1.5rem-1.5px)] sm:rounded-[calc(1rem-1.5px)] max-h-[calc(88dvh-3px)] flex flex-col overflow-hidden overscroll-contain'
              : 'contents'
          }
        >
        {/* Top Accent Banner */}
        <div
          className={`relative overflow-hidden bg-gradient-to-br shrink-0 ${
            profile.isCreator ? 'h-32 sm:h-36 bg-slate-950' : 'h-24'
          } ${
            BANNER_CLASSES[profile.accentTheme] || BANNER_CLASSES.blue
          }`}
        >
          {profile.isCreator && (
            <>
              <img
                src={CREATOR_BANNER_GIF_URL}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 bg-gradient-to-r from-amber-400/20 via-sky-400/15 to-indigo-500/20 blur-xl animate-aurora-shift"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-card-sheen"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-[24%] w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_7px_rgba(251,191,36,0.95)] animate-floating-mote"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 left-[48%] w-1 h-1 rounded-full bg-sky-200 shadow-[0_0_6px_rgba(56,189,248,0.9)] animate-floating-mote"
                style={{ animationDelay: '-1.1s' }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 right-[28%] w-1.5 h-1.5 rounded-full bg-yellow-100 shadow-[0_0_7px_rgba(254,243,199,0.95)] animate-floating-mote"
                style={{ animationDelay: '-2.3s' }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 right-[14%] w-1 h-1 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-floating-mote"
                style={{ animationDelay: '-3.1s' }}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="pointer-events-none absolute top-4 left-6 w-3.5 h-3.5 text-amber-300 animate-star-twinkle"
                fill="currentColor"
              >
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="pointer-events-none absolute top-7 left-20 w-2.5 h-2.5 text-sky-300 animate-star-twinkle"
                style={{ animationDelay: '-0.9s' }}
                fill="currentColor"
              >
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="pointer-events-none absolute bottom-4 right-16 w-3 h-3 text-indigo-300 animate-star-twinkle"
                style={{ animationDelay: '-1.7s' }}
                fill="currentColor"
              >
                <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
              </svg>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="absolute top-3 right-3 z-20 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 pb-6 -mt-11 space-y-4 overflow-y-auto relative z-10">
          <div className="flex items-end justify-between gap-3">
            <ProfileAvatar
              photoURL={
                isSelf
                  ? ownerPhotoURL ?? null
                  : DEFAULT_PUBLIC_USER_AVATAR_URL
              }
              label={profile.displayName}
              size="xl"
              isCreator={profile.isCreator}
              frame={profile.avatarFrame}
              sticker={profile.avatarSticker}
            />

            <div className="flex items-center gap-2 pt-2">
              {currentUid && (
                <button
                  type="button"
                  onClick={handleToggleLike}
                  disabled={isTogglingLike}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    likedByMe
                      ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 shrink-0 ${
                      likedByMe ? 'fill-current' : ''
                    }`}
                  />
                  <span className="font-mono tabular-nums">{likesCount}</span>
                </button>
              )}

              {isSelf && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditOwnProfile();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 shrink-0" />
                  <span>កែប្រែ Profile</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h2
              id="profile-showcase-title"
              className={`text-xl font-display font-bold ${
                profile.isCreator
                  ? 'text-luxury-gold'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {profile.displayName}
            </h2>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOnline
                      ? profile.presenceStatus === 'busy'
                        ? 'bg-rose-500'
                        : profile.presenceStatus === 'away'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                      : 'bg-slate-400'
                  }`}
                />
                <span className={isOnline ? 'text-emerald-700 dark:text-emerald-400 font-medium' : ''}>
                  {presenceLabel}
                </span>
              </span>

              {profile.department && (
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span>{profile.department}</span>
                </span>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {profile.bio
              ? profile.bio
              : 'មិនទាន់មានពាក្យណែនាំខ្លួនទេ។'}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
