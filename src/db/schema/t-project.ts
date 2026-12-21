import { sql } from "drizzle-orm";
import { boolean, index, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { ViewLayout } from "@/src/app/data/viewLayout";
import type { IconName } from "@/src/ui/components/IconRenderer/collections";
import { appSchema, TIMESTAMPZ_CONFIG } from "./module";
import type { TaskSelectType } from "./t-task";
import type { TaskCategorySelectType } from "./t-taskCategory";
import { user } from "./t-user";

export const project = appSchema.table(
  "project",
  {
    id: uuid("id")
      .default(sql`pg_catalog.uuidv7()`)
      .primaryKey(),
    name: text("name").notNull().default("untitled"),
    description: text("description"),

    isPrimary: boolean("is_primary").notNull().default(false),
    iconId: text("icon_id").$type<IconName>().notNull().default("folder"),

    userId: uuid("user_id")
      .references(() => user.id, { onDelete: "cascade" })
      .notNull(),

    viewLayout: text("view_layout")
      .$type<ViewLayout>()
      .notNull()
      .default("list"),

    lastTaskOrderKey: text("last_task_order_key"), // Last order key generated for a task

    lastCategoryOrderKey: text("last_category_order_key"), // Last order key generated for a category

    createdAt: timestamp("created_at", TIMESTAMPZ_CONFIG)
      .notNull()
      .defaultNow(),
  },
  (t) => [
    // FTS
    index("fts_app_project_name").using(
      "gin",
      sql`to_tsvector('simple', ${t.name})`,
    ),

    // IDX
    index("idx_app_project_userId").on(t.userId),
  ],
);

export type ProjectSelectType = typeof project.$inferSelect & {
  is_ou?: boolean;
};

export type CompleteProjectType = ProjectSelectType & {
  taskCategories: (TaskCategorySelectType & {
    tasks: TaskSelectType[];
  })[];
  uncategorizedTasks: TaskSelectType[];
  archivedTasks: TaskSelectType[];
};
