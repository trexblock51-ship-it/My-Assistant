import {
  Briefcase,
  Lock,
  LogIn,
  Pencil,
  Search,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { ProfileAccentTheme, PublicProfile } from '../types/profile';
import {
  CREATOR_BANNER_GIF_URL,
  DEFAULT_PUBLIC_USER_AVATAR_URL,
} from '../utils/creator';
import {
  formatKhmerLastSeen,
  isProfileOnlineNow,
} from '../utils/firestoreProfiles';
import { ProfileAvatar } from './ProfileAvatar';

interface CommunityProfilesViewProps {
  isAuthenticated: boolean;
  currentUid: string | null;
  ownerPhotoURL?: string | null;
  myPublicProfile: PublicProfile | null;
  profiles: PublicProfile[];
  isLoading: boolean;
  onSelectProfile: (profile: PublicProfile) => void;
  onOpenCustomizeProfile: () => void;
  onSignIn: () => void;
}

const CARD_TOP_ACCENTS: Record<ProfileAccentTheme, string> = {
  blue: 'from-blue-600/20 via-sky-500/10 to-transparent',
  emerald: 'from-emerald-600/20 via-teal-500/10 to-transparent',
  indigo: 'from-indigo-600/20 via-violet-500/10 to-transparent',
  rose: 'from-rose-600/20 via-pink-500/10 to-transparent',
  amber: 'from-amber-500/20 via-orange-400/10 to-transparent',
  gold: 'from-amber-500/30 via-blue-500/15 to-indigo-500/15',
};

const PRESENCE_TEXT = {
  online: 'កំពុងសកម្ម',
  busy: 'កំពុងរវល់',
  away: 'សម្រាកបន្តិច',
} as const;

export function CommunityProfilesView({
  isAuthenticated,
  currentUid,
  ownerPhotoURL,
  myPublicProfile,
  profiles,
  isLoading,
  onSelectProfile,
  onOpenCustomizeProfile,
  onSignIn,
}: CommunityProfilesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'online'>('all');

  const onlineCount = useMemo(
    () => profiles.filter((p) => isProfileOnlineNow(p.lastSeenAtISO)).length,
    [profiles]
  );

  const filteredProfiles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filterMode === 'online' && !isProfileOnlineNow(p.lastSeenAtISO)) {
        return false;
      }
      if (!q) return true;
      return (
        p.displayName.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q)
      );
    });
  }, [profiles, searchTerm, filterMode]);

  if (!isAuthenticated) {
    return (
      <section aria-label="សហគមន៍ Profile" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h1 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-slate-100">
            Hort Chou Jewelry
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            Designer community
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-1">
            សូមចូលគណនី Google / Gmail ដើម្បីកំណត់រចនាបទ Profile ផ្ទាល់ខ្លួន និងមើល Profile សមាជិក។
          </p>
        </div>
        <button
          type="button"
          onClick={onSignIn}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>ចូលគណនី Gmail</span>
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Hort Chou Jewelry — Designer community" className="space-y-5 sm:space-y-6">
      {/* Top Header + Customize Own Profile CTA */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors duration-200">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
            <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-slate-50">
              Hort Chou Jewelry
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 pl-7">
            Designer community
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {myPublicProfile && (
            <button
              type="button"
              onClick={() => onSelectProfile(myPublicProfile)}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <span>មើល Profile ខ្ញុំ</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCustomizeProfile}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs sm:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4 shrink-0" />
            <span>កែប្រែ Profile របស់ខ្ញុំ</span>
          </button>
        </div>
      </div>

      {/* Search & Online Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ស្វែងរកតាមឈ្មោះ ឬផ្នែកការងារ..."
            className="w-full pl-10 pr-4 py-2.5 min-h-[42px] text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>

        <div
          role="tablist"
          aria-label="ត្រងអ្នកប្រើប្រាស់អនឡាញ"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'all'}
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              filterMode === 'all'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            ទាំងអស់ ({profiles.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'online'}
            onClick={() => setFilterMode('online')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              filterMode === 'online'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            កំពុងអនឡាញ ({onlineCount})
          </button>
        </div>
      </div>

      {/* Directory Grid */}
      {isLoading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          កំពុងផ្ទុកបញ្ជី Profile អនឡាញ...
        </div>
      ) : filteredProfiles.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          មិនមាន Profile ត្រូវនឹងការស្វែងរកនេះទេ។
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProfiles.map((profile) => {
            const isOnline = isProfileOnlineNow(profile.lastSeenAtISO);
            const isSelf = profile.uid === currentUid;
            const presenceDot = isOnline ? profile.presenceStatus : 'offline';

            return (
              <motion.button
                key={profile.uid}
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() => onSelectProfile(profile)}
                className={`relative text-left rounded-2xl overflow-hidden transition-colors cursor-pointer flex flex-col ${
                  profile.isCreator
                    ? 'p-[1.5px] bg-amber-300/60 dark:bg-indigo-500/40 shadow-md shadow-amber-500/15 dark:shadow-indigo-500/20'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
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
                      ? 'relative z-10 w-full h-full bg-white dark:bg-slate-900 rounded-[calc(1rem-1.5px)] overflow-hidden flex flex-col'
                      : 'contents'
                  }
                >
                  {profile.isCreator && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 dark:via-white/10 to-transparent animate-card-sheen z-20"
                    />
                  )}
                  <div
                    className={`relative overflow-hidden bg-gradient-to-r ${
                      profile.isCreator ? 'h-20 bg-slate-950' : 'h-12'
                    } ${
                      CARD_TOP_ACCENTS[profile.accentTheme] || CARD_TOP_ACCENTS.blue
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
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-6 bg-gradient-to-r from-amber-400/20 via-sky-400/15 to-indigo-500/20 blur-lg animate-aurora-shift"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-2 left-[28%] w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-floating-mote"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-3 left-[56%] w-1 h-1 rounded-full bg-sky-200 shadow-[0_0_6px_rgba(56,189,248,0.9)] animate-floating-mote"
                          style={{ animationDelay: '-1.4s' }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-2 right-[24%] w-1.5 h-1.5 rounded-full bg-yellow-100 shadow-[0_0_6px_rgba(254,243,199,0.9)] animate-floating-mote"
                          style={{ animationDelay: '-2.6s' }}
                        />
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          className="pointer-events-none absolute top-2.5 right-4 w-3 h-3 text-amber-300 animate-star-twinkle"
                          fill="currentColor"
                        >
                          <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
                        </svg>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          className="pointer-events-none absolute top-5 right-10 w-2 h-2 text-sky-300 animate-star-twinkle"
                          style={{ animationDelay: '-1.2s' }}
                          fill="currentColor"
                        >
                          <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
                        </svg>
                      </>
                    )}
                  </div>
                  <div
                    className={`px-4 pb-4 ${
                      profile.isCreator ? '-mt-7' : '-mt-6'
                    } flex-1 flex flex-col justify-between gap-3 relative z-10`}
                  >
                    <div className="flex items-start gap-3">
                      <ProfileAvatar
                        photoURL={
                          isSelf
                            ? ownerPhotoURL ?? null
                            : DEFAULT_PUBLIC_USER_AVATAR_URL
                        }
                        label={profile.displayName}
                        size="lg"
                        isCreator={profile.isCreator}
                        frame={profile.avatarFrame}
                        sticker={profile.avatarSticker}
                        presenceDot={presenceDot}
                      />
                      <div className="min-w-0 flex-1 pt-6">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`font-display font-bold text-sm sm:text-base truncate ${
                              profile.isCreator
                                ? 'text-luxury-gold'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {profile.displayName}
                          </span>
                          {isSelf && (
                            <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400">
                              (អ្នក)
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {isOnline
                            ? PRESENCE_TEXT[profile.presenceStatus]
                            : formatKhmerLastSeen(profile.lastSeenAtISO)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {profile.department && (
                        <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{profile.department}</span>
                        </div>
                      )}
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[2rem]">
                        {profile.bio || 'មិនទាន់មានពាក្យណែនាំខ្លួន'}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </section>
  );
}
