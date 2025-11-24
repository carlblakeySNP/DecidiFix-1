import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subscription types: 'trial', 'single', 'unlimited'
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar("type").notNull(), // 'trial' | 'single' | 'unlimited'
  status: varchar("status").notNull(), // 'active' | 'expired' | 'cancelled'
  scorecardLibraryId: integer("scorecard_library_id").references(() => scorecardLibrary.id), // null for unlimited/trial
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Scorecard library - templates available for users (250+ topics)
export const scorecardLibrary = pgTable("scorecard_library", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(), // 'personal' | 'professional' | 'life'
  subcategory: varchar("subcategory").notNull(), // 'family', 'career', 'real-estate', etc.
  type: varchar("type").notNull(), // 'quick-view' | 'in-depth'
  icon: text("icon"), // lucide icon name
  defaultCriteria: jsonb("default_criteria").notNull(), // Array of { name, weight, subcriteria? }
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User-created scorecards (instances of library templates or custom)
export const scorecards = pgTable("scorecards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  scorecardLibraryId: integer("scorecard_library_id").references(() => scorecardLibrary.id),
  title: text("title").notNull(),
  type: varchar("type").notNull(), // 'quick-view' | 'in-depth' | 'buildable'
  status: varchar("status").default('draft').notNull(), // 'draft' | 'in-progress' | 'completed'
  currentStep: integer("current_step").default(1).notNull(), // 1-6 for multi-step flow
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Contributors/decision-makers for a scorecard
export const contributors = pgTable("contributors", {
  id: serial("id").primaryKey(),
  scorecardId: integer("scorecard_id").notNull().references(() => scorecards.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull(), // percentage 0-100
  order: integer("order").notNull(), // display order
  createdAt: timestamp("created_at").defaultNow(),
});

// Criteria for evaluation in a scorecard
export const criteria = pgTable("criteria", {
  id: serial("id").primaryKey(),
  scorecardId: integer("scorecard_id").notNull().references(() => scorecards.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull(), // percentage 0-100
  parentCriteriaId: integer("parent_criteria_id"), // for in-depth subcriteria
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Options/candidates being evaluated
export const options = pgTable("options", {
  id: serial("id").primaryKey(),
  scorecardId: integer("scorecard_id").notNull().references(() => scorecards.id, { onDelete: 'cascade' }),
  name: text("name").notNull(),
  description: text("description"),
  order: integer("order").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Ratings: contributor x criteria x option
export const ratings = pgTable("ratings", {
  id: serial("id").primaryKey(),
  scorecardId: integer("scorecard_id").notNull().references(() => scorecards.id, { onDelete: 'cascade' }),
  contributorId: integer("contributor_id").notNull().references(() => contributors.id, { onDelete: 'cascade' }),
  criteriaId: integer("criteria_id").notNull().references(() => criteria.id, { onDelete: 'cascade' }),
  optionId: integer("option_id").notNull().references(() => options.id, { onDelete: 'cascade' }),
  score: integer("score").notNull(), // 0-10 scale
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  subscriptions: many(subscriptions),
  scorecards: many(scorecards),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  scorecardLibraryItem: one(scorecardLibrary, {
    fields: [subscriptions.scorecardLibraryId],
    references: [scorecardLibrary.id],
  }),
}));

export const scorecardsRelations = relations(scorecards, ({ one, many }) => ({
  user: one(users, {
    fields: [scorecards.userId],
    references: [users.id],
  }),
  scorecardLibraryItem: one(scorecardLibrary, {
    fields: [scorecards.scorecardLibraryId],
    references: [scorecardLibrary.id],
  }),
  contributors: many(contributors),
  criteria: many(criteria),
  options: many(options),
  ratings: many(ratings),
}));

export const contributorsRelations = relations(contributors, ({ one, many }) => ({
  scorecard: one(scorecards, {
    fields: [contributors.scorecardId],
    references: [scorecards.id],
  }),
  ratings: many(ratings),
}));

export const criteriaRelations = relations(criteria, ({ one, many }) => ({
  scorecard: one(scorecards, {
    fields: [criteria.scorecardId],
    references: [scorecards.id],
  }),
  ratings: many(ratings),
}));

export const optionsRelations = relations(options, ({ one, many }) => ({
  scorecard: one(scorecards, {
    fields: [options.scorecardId],
    references: [scorecards.id],
  }),
  ratings: many(ratings),
}));

export const ratingsRelations = relations(ratings, ({ one }) => ({
  scorecard: one(scorecards, {
    fields: [ratings.scorecardId],
    references: [scorecards.id],
  }),
  contributor: one(contributors, {
    fields: [ratings.contributorId],
    references: [contributors.id],
  }),
  criteria: one(criteria, {
    fields: [ratings.criteriaId],
    references: [criteria.id],
  }),
  option: one(options, {
    fields: [ratings.optionId],
    references: [options.id],
  }),
}));

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertSubscription = typeof subscriptions.$inferInsert;
export type Subscription = typeof subscriptions.$inferSelect;

export type InsertScorecardLibrary = typeof scorecardLibrary.$inferInsert;
export type ScorecardLibrary = typeof scorecardLibrary.$inferSelect;

export type InsertScorecard = typeof scorecards.$inferInsert;
export type Scorecard = typeof scorecards.$inferSelect;

export type InsertContributor = typeof contributors.$inferInsert;
export type Contributor = typeof contributors.$inferSelect;

export type InsertCriteria = typeof criteria.$inferInsert;
export type Criteria = typeof criteria.$inferSelect;

export type InsertOption = typeof options.$inferInsert;
export type Option = typeof options.$inferSelect;

export type InsertRating = typeof ratings.$inferInsert;
export type Rating = typeof ratings.$inferSelect;

// Zod schemas
export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertScorecardLibrarySchema = createInsertSchema(scorecardLibrary).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertScorecardSchema = createInsertSchema(scorecards).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export const insertContributorSchema = createInsertSchema(contributors).omit({
  id: true,
  createdAt: true,
});

export const insertCriteriaSchema = createInsertSchema(criteria).omit({
  id: true,
  createdAt: true,
});

export const insertOptionSchema = createInsertSchema(options).omit({
  id: true,
  createdAt: true,
});

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
