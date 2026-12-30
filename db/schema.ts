import {sqliteTable, text, integer} from "drizzle-orm/sqlite-core";
export const progress = sqliteTable("progress", {
  user: text("user").primaryKey(),
  version: integer("version").notNull(),
  data: text("data").notNull()
});
export const learningPreferences = sqliteTable("learning_preferences", {
  user: text("user").primaryKey(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at").notNull()
});
export const conceptProgress = sqliteTable("concept_progress", {
  user: text("user").primaryKey(),
  completed: integer("completed").notNull(),
  understood: integer("understood").notNull(),
  draft: text("draft").notNull(),
  revision: integer("revision").notNull()
});
export const conceptWorkspace = sqliteTable("concept_workspace", {
  user: text("user").primaryKey(),
  data: text("data").notNull(),
  revision: integer("revision").notNull()
});
export const codingTestProgress = sqliteTable("coding_test_progress", {
  key: text("key").primaryKey(),
  user: text("user").notNull(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at").notNull()
});

// Workspace lock is separate from hosted identity and never grants identity.
export const workspaceAccess = sqliteTable("workspace_access", {
  user: text("user").primaryKey(),
  locked: integer("locked").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export const ltAccounts=sqliteTable("lt_accounts",{id:text("id").primaryKey(),email:text("email").notNull().unique(),displayName:text("display_name").notNull(),salt:text("salt").notNull(),passwordHash:text("password_hash").notNull(),createdAt:integer("created_at").notNull()});
export const ltSessions=sqliteTable("lt_sessions",{tokenHash:text("token_hash").primaryKey(),userId:text("user_id").notNull().references(()=>ltAccounts.id,{onDelete:"cascade"}),expiresAt:integer("expires_at").notNull()});
export const ltAuthLimits=sqliteTable("lt_auth_limits",{key:text("key").primaryKey(),attempts:integer("attempts").notNull(),expiresAt:integer("expires_at").notNull()});
