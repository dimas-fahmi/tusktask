import { nidb } from "@/src/db";

export async function cleanup(scheduledAt: Date) {
  const startDate = new Date(scheduledAt);
  startDate.setUTCDate(startDate.getUTCDate() - 2);
  startDate.setUTCHours(0, 0, 0, 0);

  const endDate = new Date(startDate);
  startDate.setUTCDate(endDate.getUTCDate() + 1);

  // Testing DB Connection
  const result = await nidb.query.image.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lt: endDate,
      },
    },
  });

  console.log(
    result.length ? `Found ${result.length} images.` : "No image found.",
  );
}
