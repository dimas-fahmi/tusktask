import { sql } from "drizzle-orm";
import {
  index,
  integer,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { mediaSchema, TIMESTAMPZ_CONFIG } from "./module";
import { user } from "./t-user";

export const image = mediaSchema.table(
  "image",
  {
    // ID
    id: uuid("id")
      .default(sql`pg_catalog.uuidv7()`)
      .primaryKey(),

    // INFORMATION
    name: text("name").default("untitled").notNull(),
    description: text("description"),

    // CONSTRUCTED SRC
    src: text("src").unique(),

    // OWNERSHIP
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, {
        onDelete: "restrict",
      }),

    // UTC COMPONENT
    year: integer("year").notNull(),
    month: integer("month").notNull(),
    date: integer("date").notNull(),

    // METADATA
    format: text("format").notNull(),
    size: integer("size").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),

    // TIMESTAMPS
    createdAt: timestamp("created_at", TIMESTAMPZ_CONFIG)
      .notNull()
      .defaultNow(),
  },
  (t) => [
    // FTS
    index("fts_media_image_name").using(
      "gin",
      sql`to_tsvector('english', ${t.name})`,
    ),

    // UIDX
    uniqueIndex("uidx_media_image_src").on(t.src),

    // IDX
    index("idx_media_image_year").on(t.year),
    index("idx_media_image_month").on(t.month),
    index("idx_media_image_date").on(t.date),
    index("idx_media_image_userId").on(t.userId),
    index("idx_media_image_createdAt").on(t.format),
  ],
);

export type ImageSelectType = typeof image.$inferSelect;
