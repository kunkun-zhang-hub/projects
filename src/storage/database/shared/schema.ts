import { pgTable, serial, timestamp, index, pgPolicy, varchar, text, integer } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
	id: varchar({ length: 100 }).primaryKey().notNull(),
	title: varchar({ length: 200 }).notNull(),
	summary: varchar({ length: 500 }).notNull(),
	content: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("blog_posts_created_at_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	pgPolicy("blog_posts_允许公开删除", { as: "permissive", for: "delete", to: ["public"], using: sql`true` }),
	pgPolicy("blog_posts_允许公开更新", { as: "permissive", for: "update", to: ["public"] }),
	pgPolicy("blog_posts_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("blog_posts_允许公开读取", { as: "permissive", for: "select", to: ["public"] }),
]);

export const users = pgTable("users", {
	id: serial().primaryKey().notNull(),
	username: varchar({ length: 50 }).notNull().unique(),
	password: varchar({ length: 255 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("users_username_idx").using("btree", table.username.asc().nullsLast().op("varchar_ops")),
	pgPolicy("users_允许公开读取", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
	pgPolicy("users_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
]);

export const gameRecords = pgTable("game_records", {
	id: serial().primaryKey().notNull(),
	userId: integer("user_id").notNull(),
	scenario: varchar({ length: 100 }).notNull(),
	finalScore: integer("final_score").notNull(),
	result: varchar({ length: 20 }).notNull(),
	playedAt: timestamp("played_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("game_records_user_id_idx").using("btree", table.userId.asc().nullsLast().op("int4_ops")),
	index("game_records_played_at_idx").using("btree", table.playedAt.asc().nullsLast().op("timestamptz_ops")),
	pgPolicy("game_records_允许公开读取", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
	pgPolicy("game_records_允许公开写入", { as: "permissive", for: "insert", to: ["public"] }),
]);
