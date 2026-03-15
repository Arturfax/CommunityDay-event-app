// ─── User ────────────────────────────────────────────────────────────────────

export type UserRole = 'attendee' | 'speaker' | 'admin';

export interface User {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  countryName: string;
  company: string;
  position: string;
  linkedinUrl: string;
  profileImageUrl: string;
  role: UserRole;
  interests: string[];
  allergies: string[];
  foodPreferences: string[];
  foodNotes: string;
  acceptingConnections: boolean;
  fcmToken: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreview {
  uid: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  countryName: string;
  company: string;
  position: string;
  profileImageUrl: string;
  interests: string[];
}

// ─── Country ─────────────────────────────────────────────────────────────────

export interface Country {
  code: string;
  name: string;
  flagEmoji: string;
}

// ─── Lecture ─────────────────────────────────────────────────────────────────

export interface LectureTopic {
  id: string;
  title: string;
  voteCount: number;
}

export interface Lecture {
  id: string;
  title: string;
  description: string;
  speakerId: string;
  speakerName: string;
  startTime: Date;
  endTime: Date;
  location: string;
  day: string; // "YYYY-MM-DD"
  topics: LectureTopic[];
  totalVotes: number;
  createdAt: Date;
}

export interface Vote {
  id: string;
  userId: string;
  lectureId: string;
  topicId: string;
  createdAt: Date;
}

// ─── Expert ──────────────────────────────────────────────────────────────────

export interface ExpertAvailability {
  date: string; // "YYYY-MM-DD"
  startTime: string; // "HH:MM"
  endTime: string;
  location: string;
}

export interface Expert {
  id: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  countryName: string;
  expertise: string;
  company: string;
  bio: string;
  profileImageUrl: string;
  availability: ExpertAvailability[];
}

// ─── Connection ───────────────────────────────────────────────────────────────

export type ConnectionStatus = 'pending' | 'accepted' | 'declined';

export interface Connection {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: ConnectionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConnectionWithUser extends Connection {
  user: UserPreview; // the "other" user
}

// ─── Notification ─────────────────────────────────────────────────────────────

export type NotificationType =
  | 'connection_request'
  | 'connection_accepted'
  | 'lecture_reminder'
  | 'poll_open';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, string>;
  read: boolean;
  createdAt: Date;
}

// ─── Whitelist ────────────────────────────────────────────────────────────────

export interface WhitelistEntry {
  id: string;
  email: string;
  addedBy: string;
  addedAt: Date;
  registered: boolean;
}
