export type ProfileAccentTheme =
  | 'blue'
  | 'emerald'
  | 'indigo'
  | 'rose'
  | 'amber'
  | 'gold';

export type ProfileAvatarFrame =
  | 'classic'
  | 'ocean'
  | 'emerald'
  | 'royal'
  | 'creator_aurora';

export type ProfileAvatarSticker =
  | 'none'
  | 'spark'
  | 'leaf'
  | 'star'
  | 'briefcase'
  | 'crown';

export type ProfilePresenceStatus = 'online' | 'busy' | 'away';

export interface PublicProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  bio: string;
  department: string;
  accentTheme: ProfileAccentTheme;
  avatarFrame: ProfileAvatarFrame;
  avatarSticker: ProfileAvatarSticker;
  creatorBadgeText: string;
  isCreator: boolean;
  isPublic: boolean;
  presenceStatus: ProfilePresenceStatus;
  lastSeenAtISO: string;
}

export interface CustomProfileUpdateInput {
  displayName: string;
  photoURL: string;
  bio: string;
  department: string;
  accentTheme: ProfileAccentTheme;
  avatarFrame: ProfileAvatarFrame;
  avatarSticker: ProfileAvatarSticker;
  creatorBadgeText: string;
  isPublic: boolean;
  presenceStatus: ProfilePresenceStatus;
}
