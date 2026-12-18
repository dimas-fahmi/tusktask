import { TRPCError } from "@trpc/server";
import {
  and,
  eq,
  gte,
  isNotNull,
  isNull,
  lte,
  type SQL,
  sql,
} from "drizzle-orm";
import { z } from "zod";
import { nidb } from "@/src/db";
import { task } from "@/src/db/schema/t-task";
import { etm } from "@/src/i18n/errorTranslation/init";
import { etzs } from "@/src/i18n/errorTranslation/schema";
import { sessionRequiredPlugin } from "../../plugins/sessionRequired";
import { createBaseProcedure } from "../../server/init";

function constructWhereClause(
  input: z.infer<ReturnType<typeof etzs.getTasksInput>>,
  userId: string,
): SQL<unknown>[] {
  const where: SQL<unknown>[] = [];

  where.push(eq(task.userId, userId));

  if (input?.projectId !== undefined) {
    where.push(eq(task.projectId, input.projectId));
  }

  if (input?.taskCategoryId !== undefined) {
    if (input.taskCategoryId === null) {
      where.push(isNull(task.taskCategoryId));
    } else {
      where.push(eq(task.taskCategoryId, input.taskCategoryId));
    }
  }

  if (input?.isArchived !== undefined) {
    if (input.isArchived) {
      where.push(isNotNull(task.archivedAt));
    } else {
      where.push(isNull(task.archivedAt));
    }
  }

  if (input.name) {
    where.push(
      sql`to_tsvector('simple', ${task.name}) @@ to_tsquery('simple', ${input.name})`,
    );
  }

  if (input.deadlineLt !== undefined) {
    where.push(lte(task.deadlineAt, input.deadlineLt));
  }

  if (input.deadlineGt !== undefined) {
    where.push(gte(task.deadlineAt, input.deadlineGt));
  }

  if (input.startLt !== undefined) {
    where.push(lte(task.deadlineAt, input.startLt));
  }

  if (input.startGt !== undefined) {
    where.push(gte(task.deadlineAt, input.startGt));
  }

  if (input.parentId !== undefined) {
    if (input.parentId === null) {
      where.push(isNull(task.parentId));
    } else {
      where.push(eq(task.parentId, input.parentId));
    }
  }

  return where;
}

export const getTasksProc = createBaseProcedure
  .concat(sessionRequiredPlugin().mainProc)
  .input(z.input(etzs.getTasksInput()))
  .query(async (opts) => {
    const { ctx, input } = opts;
    const currentUser = ctx.session.user;

    const where = constructWhereClause(input, currentUser.id);

    const result = await nidb
      .select()
      .from(task)
      .where(and(...where))
      .catch((err) => {
        console.error(err);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: etm.unknown_error.construct(),
        });
      });

    return result;
  });
