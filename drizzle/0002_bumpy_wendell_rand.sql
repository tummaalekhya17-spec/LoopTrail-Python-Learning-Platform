CREATE TABLE `concept_progress` (
	`user` text PRIMARY KEY NOT NULL,
	`completed` integer NOT NULL,
	`understood` integer NOT NULL,
	`draft` text NOT NULL,
	`revision` integer NOT NULL
);
