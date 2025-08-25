import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  location: jsonb("location").$type<{
    state: string;
    district: string;
    ward?: string;
    panchayat?: string;
    coordinates?: { lat: number; lng: number };
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const issues = pgTable("issues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  location: jsonb("location").notNull().$type<{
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
  }>(),
  attachments: text("attachments").array(),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  status: text("status").notNull().default("open"), // open, in-progress, closed
  priority: text("priority").default("medium"), // low, medium, high
  submittedBy: varchar("submitted_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  issueId: varchar("issue_id").notNull().references(() => issues.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  voteType: text("vote_type").notNull(), // upvote, downvote
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  issueId: varchar("issue_id").notNull().references(() => issues.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  parentId: varchar("parent_id"), // for nested comments
  locationWeight: integer("location_weight").default(1), // higher for users from same area
  createdAt: timestamp("created_at").defaultNow(),
});

export const administrativeLevels = pgTable("administrative_levels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  level: text("level").notNull(), // country, state, district, ward, panchayat
  parentId: varchar("parent_id"),
  coordinates: jsonb("coordinates").$type<{ lat: number; lng: number; bounds?: any }>(),
  issueCount: integer("issue_count").default(0),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertIssueSchema = createInsertSchema(issues).omit({
  id: true,
  upvotes: true,
  downvotes: true,
  createdAt: true,
}).extend({
  attachments: z.array(z.string()).optional(),
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Issue = typeof issues.$inferSelect;
export type InsertIssue = z.infer<typeof insertIssueSchema>;

export type Vote = typeof votes.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;

export type AdministrativeLevel = typeof administrativeLevels.$inferSelect;
