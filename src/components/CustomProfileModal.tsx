import {
  Briefcase,
  Camera,
  Check,
  Crown,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Leaf,
  Lock,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type {
  CustomProfileUpdateInput,
  ProfileAccentTheme,
  ProfileAvatarFrame,
  ProfileAvatarSticker,
  ProfilePresenceStatus,
  PublicProfile,
} from '../types/profile';
import { CREATOR_BANNER_GIF_URL } from '../utils/creator';
import { sanitizePhotoURL } from '../utils/firestoreProfiles';
import { processProfileImageFile } from '../utils/imageUpload';
import { ProfileAvatar } from './ProfileAvatar';

interface CustomProfileModalProps {
  isOpen: boolean;
  isCreator: boolean;
  ownerPhotoURL?: string | null;
  googlePhotoURL?: string | null;
  currentName: string;
  publicProfile: PublicProfile | null;
  onClose: () => void;
  onSaveProfile: (input: CustomProfileUpdateInput) => Promise<void>;
}

const THEME_OPTIONS: {
  id: ProfileAccentTheme;
  label: string;
  swatch: string;
  banner: string;
  creatorOnly?: boolean;
}[] = [
  {
    id: 'blue',
    label: 'ខៀវ',
    swatch: 'bg-blue-600',
    banner: 'from-blue-600/20 via-sky-500/10 to-transparent',
  },
  {
    id: 'emerald',
    label: 'បៃតង',
    swatch: 'bg-emerald-600',
    banner: 'from-emerald-600/20 via-teal-500/10 to-transparent',
  },
  {
    id: 'indigo',
    label: 'ស្វាយ',
    swatch: 'bg-indigo-600',
    banner: 'from-indigo-600/20 via-violet-500/10 to-transparent',
  },
  {
    id: 'rose',
    label: 'ផ្កាឈូក',
    swatch: 'bg-rose-600',
    banner: 'from-rose-600/20 via-pink-500/10 to-transparent',
  },
  {
    id: 'amber',
    label: 'ទឹកក្រូច',
    swatch: 'bg-amber-600',
    banner: 'from-amber-500/20 via-orange-400/10 to-transparent',
  },
  {
    id: 'gold',
    label: 'មាស Aurora',
    swatch: 'bg-gradient-to-tr from-amber-500 via-sky-400 to-indigo-500',
    banner: 'from-amber-500/25 via-sky-500/15 to-indigo-500/15',
    creatorOnly: true,
  },
];

const FRAME_OPTIONS: {
  id: ProfileAvatarFrame;
  label: string;
  creatorOnly?: boolean;
}[] = [
  { id: 'classic', label: 'សាមញ្ញ' },
  { id: 'ocean', label: 'មហាសមុទ្រ' },
  { id: 'emerald', label: 'មរកត' },
  { id: 'royal', label: 'រាជវង្ស' },
  { id: 'creator_aurora', label: 'ស៊ុមពន្លឺអធិរាជ', creatorOnly: true },
];

const STICKER_OPTIONS: {
  id: ProfileAvatarSticker;
  label: string;
  Icon?: typeof Star;
  creatorOnly?: boolean;
}[] = [
  { id: 'none', label: 'គ្មាន' },
  { id: 'spark', label: 'ពន្លឺ', Icon: Sparkles },
  { id: 'leaf', label: 'ស្លឹកឈើ', Icon: Leaf },
  { id: 'star', label: 'ផ្កាយ', Icon: Star },
  { id: 'briefcase', label: 'ការងារ', Icon: Briefcase },
  { id: 'crown', label: 'មកុដមាស', Icon: Crown, creatorOnly: true },
];

const PRESENCE_OPTIONS: {
  id: ProfilePresenceStatus;
  label: string;
  dotClass: string;
}[] = [
  { id: 'online', label: 'កំពុងសកម្ម', dotClass: 'bg-emerald-500' },
  { id: 'busy', label: 'កំពុងរវល់', dotClass: 'bg-rose-500' },
  { id: 'away', label: 'សម្រាកបន្តិច', dotClass: 'bg-amber-500' },
];

export function CustomProfileModal({
  isOpen,
  isCreator,
  ownerPhotoURL,
  googlePhotoURL,
  currentName,
  publicProfile,
  onClose,
  onSaveProfile,
}: CustomProfileModalProps) {
  const [displayName, setDisplayName] = useState(currentName);
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [accentTheme, setAccentTheme] = useState<ProfileAccentTheme>('blue');
  const [avatarFrame, setAvatarFrame] = useState<ProfileAvatarFrame>('classic');
  const [avatarSticker, setAvatarSticker] = useState<ProfileAvatarSticker>('none');
  const [creatorBadgeText, setCreatorBadgeText] = useState('');
  const [presenceStatus, setPresenceStatus] = useState<ProfilePresenceStatus>('online');
  const [isPublic, setIsPublic] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDisplayName(publicProfile?.displayName || currentName);
    setDepartment(publicProfile?.department || '');
    setBio(publicProfile?.bio || '');
    setPhotoURL(
      ownerPhotoURL !== undefined
        ? ownerPhotoURL || ''
        : sanitizePhotoURL(googlePhotoURL)
    );
    setAccentTheme(
      publicProfile?.accentTheme || (isCreator ? 'gold' : 'blue')
    );
    setAvatarFrame(
      publicProfile?.avatarFrame || (isCreator ? 'creator_aurora' : 'classic')
    );
    setAvatarSticker(
      publicProfile?.avatarSticker || (isCreator ? 'spark' : 'none')
    );
    setCreatorBadgeText('');
    setPresenceStatus(publicProfile?.presenceStatus || 'online');
    setIsPublic(publicProfile?.isPublic ?? true);
    setError(null);
  }, [isOpen, publicProfile, ownerPhotoURL, currentName, googlePhotoURL, isCreator]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeBanner =
    THEME_OPTIONS.find((t) => t.id === accentTheme)?.banner ??
    THEME_OPTIONS[0].banner;

  const previewPhoto = sanitizePhotoURL(photoURL);
  const previewName = displayName.trim() || currentName || 'អ្នកប្រើប្រាស់';

  const handlePhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setIsProcessingPhoto(true);
    try {
      const optimizedDataUrl = await processProfileImageFile(file);
      setPhotoURL(optimizedDataUrl);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'មិនអាចជ្រើសរូបភាពនេះបានទេ សូមសាកល្បងម្តងទៀត។'
      );
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (cleanName.length < 2) {
      setError('សូមបញ្ចូលឈ្មោះបង្ហាញយ៉ាងតិច ២ តួអក្សរ។');
      return;
    }
    const trimmedPhoto = photoURL.trim();
    if (trimmedPhoto && !sanitizePhotoURL(trimmedPhoto)) {
      setError('រូបភាពមិនត្រឹមត្រូវទេ — សូមជ្រើសរូបភាពពីម៉ាស៊ីន ឬប្រើអក្សរកាត់។');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSaveProfile({
        displayName: cleanName,
        photoURL: trimmedPhoto,
        bio,
        department,
        accentTheme,
        avatarFrame,
        avatarSticker,
        creatorBadgeText,
        isPublic,
        presenceStatus,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'មិនអាចរក្សាទុក Profile បានទេ សូមសាកល្បងម្តងទៀត។'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-profile-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-xl max-h-[90dvh] flex flex-col shadow-xl overflow-hidden overscroll-contain animate-sheet-up">
        <div
          className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mt-3 mb-1 shrink-0 sm:hidden"
          aria-hidden="true"
        />

        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <h2
            id="custom-profile-modal-title"
            className="text-lg font-display font-semibold text-slate-900 dark:text-slate-100"
          >
            កំណត់រចនាបទ Profile ផ្ទាល់ខ្លួន
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6"
        >
          {/* Live Online Profile Preview */}
          <div
            className={`rounded-2xl overflow-hidden relative ${
              isCreator
                ? 'p-[1.5px] bg-amber-300/60 dark:bg-indigo-500/40 shadow-md shadow-amber-500/15 dark:shadow-indigo-500/20'
                : 'border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40'
            }`}
          >
            {isCreator && (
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
                isCreator
                  ? 'relative z-10 rounded-[calc(1rem-1.5px)] overflow-hidden bg-slate-50/95 dark:bg-slate-950/90'
                  : 'contents'
              }
            >
              <div
                className={`relative overflow-hidden bg-gradient-to-r ${
                  isCreator ? 'h-20 bg-slate-950' : 'h-14'
                } ${activeBanner}`}
              >
                {isCreator && (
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
                      className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-card-sheen"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-2 left-[28%] w-1.5 h-1.5 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(251,191,36,0.9)] animate-floating-mote"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-[58%] w-1 h-1 rounded-full bg-sky-200 shadow-[0_0_6px_rgba(56,189,248,0.9)] animate-floating-mote"
                      style={{ animationDelay: '-1.5s' }}
                    />
                  </>
                )}
              </div>
              <div
                className={`px-4 pb-4 ${
                  isCreator ? '-mt-8' : '-mt-7'
                } flex items-end gap-3.5 relative z-10`}
              >
                <div className="relative shrink-0">
                  <ProfileAvatar
                    photoURL={previewPhoto || null}
                    label={previewName}
                    size="lg"
                    isCreator={isCreator}
                    frame={avatarFrame}
                    sticker={avatarSticker}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessingPhoto}
                    aria-label="ប្តូររូបភាព Profile"
                    title="ជ្រើសរូបភាពពីម៉ាស៊ីន"
                    className="absolute -bottom-1 -right-1 z-40 w-7 h-7 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer disabled:opacity-60"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="min-w-0 flex-1 pt-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-display font-bold text-base truncate ${
                        isCreator
                          ? 'text-luxury-gold'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {previewName}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {department.trim() || 'គ្មានតួនាទី'} ·{' '}
                    {PRESENCE_OPTIONS.find((p) => p.id === presenceStatus)?.label}
                  </div>
                  {bio.trim() && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 line-clamp-2">
                      {bio.trim()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="custom-display-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                ឈ្មោះបង្ហាញ
              </label>
              <input
                id="custom-display-name"
                type="text"
                maxLength={120}
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="ឧទាហរណ៍៖ សុខ វិបុល"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="custom-department"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                តួនាទី / ផ្នែក (ស្រេចចិត្ត)
              </label>
              <input
                id="custom-department"
                type="text"
                maxLength={80}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="ឧ. គណនេយ្យ, ផ្នែក IT, ការិយាល័យ..."
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="custom-bio"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              ពាក្យណែនាំខ្លួន / Bio ({bio.length}/180)
            </label>
            <textarea
              id="custom-bio"
              rows={2}
              maxLength={180}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="សរសេរពាក្យស្វាគមន៍ ឬពាក្យស្លោកខ្លីៗសម្រាប់អ្នកដទៃមើល..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 resize-none"
            />
          </div>

          {/* Device Photo Picker */}
          <div className="space-y-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <ImageIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>រូបភាព Profile</span>
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFileChange}
              className="hidden"
            />

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessingPhoto}
                className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isProcessingPhoto ? 'កំពុងរៀបចំរូបភាព...' : 'ជ្រើសរូបពីទូរស័ព្ទ / កុំព្យូទ័រ'}
                </span>
              </button>

              {googlePhotoURL && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotoURL(sanitizePhotoURL(googlePhotoURL));
                    if (error) setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  <span>ប្រើរូប Google</span>
                </button>
              )}

              {isCreator && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotoURL(CREATOR_BANNER_GIF_URL);
                    if (error) setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-amber-300/70 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 text-xs font-medium text-amber-800 dark:text-amber-300 transition-colors cursor-pointer"
                >
                  <span>រូប GIF</span>
                </button>
              )}

              {photoURL && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotoURL('');
                    if (error) setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>ប្រើអក្សរកាត់</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Lock className="w-3 h-3 shrink-0" />
              <span>
                រូបភាពពិតបង្ហាញសម្រាប់តែអ្នកផ្ទាល់ប៉ុណ្ណោះ — សមាជិកដទៃនឹងឃើញរូបតំណាង User មាសជំនួស។
              </span>
            </p>
          </div>

          {/* Online Presence Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              ស្ថានភាពអនឡាញ (Online Status)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PRESENCE_OPTIONS.map((opt) => {
                const selected = presenceStatus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPresenceStatus(opt.id)}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${opt.dotClass}`} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Theme Picker */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              ពណ៌ប្រធានបទ Profile
            </span>
            <div className="flex flex-wrap gap-2">
              {THEME_OPTIONS.filter((t) => !t.creatorOnly || isCreator).map((t) => {
                const selected = accentTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAccentTheme(t.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'border-slate-900 dark:border-slate-100 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full ${t.swatch}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar Frame Picker */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              ស៊ុមរូបភាព Profile
            </span>
            <div className="flex flex-wrap gap-2">
              {FRAME_OPTIONS.filter((f) => !f.creatorOnly || isCreator).map((f) => {
                const selected = avatarFrame === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAvatarFrame(f.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Avatar Sticker Picker */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              សញ្ញាសម្គាល់លើ Profile
            </span>
            <div className="flex flex-wrap gap-2">
              {STICKER_OPTIONS.filter((s) => !s.creatorOnly || isCreator).map((s) => {
                const selected = avatarSticker === s.id;
                const IconComp = s.Icon;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAvatarSticker(s.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-600 dark:border-blue-400 bg-blue-50/70 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {IconComp && <IconComp className="w-3.5 h-3.5" />}
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Public Directory Visibility Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/60 dark:bg-slate-800/40">
            <div className="flex items-start gap-2.5 min-w-0">
              {isPublic ? (
                <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <EyeOff className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100">
                  បង្ហាញ Profile ក្នុងបញ្ជីអនឡាញ
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>អ៊ីមែល និងកំណត់ត្រាវត្តមាននៅរក្សាជាឯកជន ១០០%</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPublic}
              onClick={() => setIsPublic((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                isPublic
                  ? 'bg-blue-700 dark:bg-blue-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isPublic ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {error && (
            <p className="text-sm text-rose-700 dark:text-rose-400 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl sm:rounded-lg transition-colors cursor-pointer"
            >
              បោះបង់
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full sm:w-auto px-5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl sm:rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? 'កំពុងរក្សាទុក...' : 'រក្សាទុក Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
