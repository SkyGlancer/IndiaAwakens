import mongoose, { Schema, Document } from "mongoose";
import { z } from "zod";

// MongoDB User Interface
export interface IUser extends Document {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// User Schema for MongoDB
const userSchema = new Schema<IUser>({
  id: { type: String, required: true, unique: true },
  email: { type: String, unique: true, sparse: true },
  firstName: String,
  lastName: String,
  profileImageUrl: String,
}, {
  timestamps: true
});

export const UserModel = mongoose.model<IUser>('User', userSchema);

// Issue Location Interface
export interface IIssueLocation {
  state: string;
  district: string;
  ward?: string;
  panchayat?: string;
  exactAddress: string;
  coordinates?: {
    startLeft?: string;
    startRight?: string;
    endLeft?: string;
    endRight?: string;
  };
}

// MongoDB Issue Interface
export interface IIssue extends Document {
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  location: IIssueLocation;
  attachments: string[];
  upvotes: number;
  downvotes: number;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  submittedBy?: string;
  createdAt: Date;
}

// Issue Schema for MongoDB
const issueSchema = new Schema<IIssue>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  subcategory: String,
  location: {
    state: { type: String, required: true },
    district: { type: String, required: true },
    ward: String,
    panchayat: String,
    exactAddress: { type: String, required: true },
    coordinates: {
      startLeft: String,
      startRight: String,
      endLeft: String,
      endRight: String
    }
  },
  attachments: [String],
  upvotes: { type: Number, default: 0 },
  downvotes: { type: Number, default: 0 },
  status: { type: String, enum: ['open', 'in-progress', 'closed'], default: 'open' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  submittedBy: String
}, {
  timestamps: true
});

export const IssueModel = mongoose.model<IIssue>('Issue', issueSchema);

// MongoDB Vote Interface
export interface IVote extends Document {
  issueId: string;
  userId: string;
  voteType: 'upvote' | 'downvote';
  createdAt: Date;
}

// Vote Schema for MongoDB
const voteSchema = new Schema<IVote>({
  issueId: { type: String, required: true },
  userId: { type: String, required: true },
  voteType: { type: String, enum: ['upvote', 'downvote'], required: true },
}, {
  timestamps: true
});

voteSchema.index({ issueId: 1, userId: 1 }, { unique: true });
export const VoteModel = mongoose.model<IVote>('Vote', voteSchema);

// MongoDB Comment Interface
export interface IComment extends Document {
  issueId: string;
  userId: string;
  content: string;
  parentId?: string;
  locationWeight: number;
  createdAt: Date;
}

// Comment Schema for MongoDB
const commentSchema = new Schema<IComment>({
  issueId: { type: String, required: true },
  userId: { type: String, required: true },
  content: { type: String, required: true },
  parentId: String,
  locationWeight: { type: Number, default: 1 },
}, {
  timestamps: true
});

export const CommentModel = mongoose.model<IComment>('Comment', commentSchema);

// MongoDB Administrative Level Interface
export interface IAdministrativeLevel extends Document {
  id: string;
  name: string;
  level: 'country' | 'state' | 'district' | 'ward' | 'panchayat';
  parentId?: string;
  coordinates?: { lat: number; lng: number; bounds?: any };
  issueCount: number;
}

// Administrative Level Schema for MongoDB
const administrativeLevelSchema = new Schema<IAdministrativeLevel>({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  level: { type: String, enum: ['country', 'state', 'district', 'ward', 'panchayat'], required: true },
  parentId: String,
  coordinates: {
    lat: Number,
    lng: Number,
    bounds: Schema.Types.Mixed
  },
  issueCount: { type: Number, default: 0 }
});

export const AdministrativeLevelModel = mongoose.model<IAdministrativeLevel>('AdministrativeLevel', administrativeLevelSchema);

// Session storage for Replit Auth
export interface ISession extends Document {
  sid: string;
  sess: any;
  expire: Date;
}

const sessionSchema = new Schema<ISession>({
  sid: { type: String, required: true, unique: true },
  sess: { type: Schema.Types.Mixed, required: true },
  expire: { type: Date, required: true }
});

sessionSchema.index({ expire: 1 }, { expireAfterSeconds: 0 });
export const SessionModel = mongoose.model<ISession>('Session', sessionSchema);

// Zod schemas for validation
export const insertUserSchema = z.object({
  id: z.string(),
  email: z.string().email().nullable(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  profileImageUrl: z.string().nullable(),
});

export const insertIssueSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  subcategory: z.string().optional(),
  location: z.object({
    state: z.string(),
    district: z.string(),
    ward: z.string().optional(),
    panchayat: z.string().optional(),
    exactAddress: z.string(),
    coordinates: z.object({
      startLeft: z.string().optional(),
      startRight: z.string().optional(),
      endLeft: z.string().optional(),
      endRight: z.string().optional(),
    }).optional(),
  }),
  attachments: z.array(z.string()).optional(),
  status: z.enum(['open', 'in-progress', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  submittedBy: z.string().optional(),
});

export const insertVoteSchema = z.object({
  issueId: z.string(),
  userId: z.string(),
  voteType: z.enum(['upvote', 'downvote']),
});

export const insertCommentSchema = z.object({
  issueId: z.string(),
  userId: z.string(),
  content: z.string().min(1),
  parentId: z.string().optional(),
  locationWeight: z.number().optional(),
});

// Types
export type User = IUser;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = InsertUser; // For Replit auth compatibility

export type Issue = IIssue;
export type InsertIssue = z.infer<typeof insertIssueSchema>;

export type Vote = IVote;
export type InsertVote = z.infer<typeof insertVoteSchema>;

export type Comment = IComment;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type AdministrativeLevel = IAdministrativeLevel;

// Database connection
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  
  try {
    await mongoose.connect('mongodb://localhost:27017/indiaawakens');
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}
