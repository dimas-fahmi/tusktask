import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { authSchema, TIMESTAMPZ_CONFIG } from "./module";
import { user } from "./t-user";

export const passkey = authSchema.table(
  "passkey",
  {
    id: uuid("id").default(sql`pg_catalog.uuidv7()`).primaryKey(),
    name: text("name"),
    publicKey: text("public_key").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    credentialID: text("credential_id").notNull(),
    counter: integer("counter").notNull(),
    deviceType: text("device_type").notNull(),
    backedUp: boolean("backed_up").notNull(),
    transports: text("transports"),
    createdAt: timestamp("created_at", TIMESTAMPZ_CONFIG),
    aaguid: text("aaguid"),
  },
  (t) => [
    // IDX
    index("idx_auth_passkey_userId").on(t.userId),
  ],
);
