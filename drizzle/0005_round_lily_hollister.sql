CREATE TABLE `workspace_access` (
	`user` text PRIMARY KEY NOT NULL,
	`locked` integer NOT NULL,
	`updated_at` integer NOT NULL
);
