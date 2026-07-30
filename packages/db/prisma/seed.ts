import { PrismaClient } from "@prisma/client";
import {
  BLUEPRINT,
  BLUEPRINT_VERSION,
  EXAM_CODE,
  type BlueprintNode,
} from "./data/ccna-200-301-blueprint.js";

const prisma = new PrismaClient();

/**
 * Upsert one topic node and recurse into its children. Idempotent: `code` is
 * the unique key, so re-running the seed updates titles/order in place rather
 * than duplicating rows.
 */
async function upsertTopic(
  node: BlueprintNode,
  opts: {
    level: number;
    order: number;
    parentId: string | null;
    weight?: number | null;
  }
): Promise<number> {
  const { level, order, parentId, weight = null } = opts;

  const topic = await prisma.topic.upsert({
    where: { code: node.code },
    create: {
      code: node.code,
      title: node.title,
      level,
      order,
      weight,
      parentId,
      examCode: EXAM_CODE,
      blueprintVersion: BLUEPRINT_VERSION,
    },
    update: {
      title: node.title,
      level,
      order,
      weight,
      parentId,
      examCode: EXAM_CODE,
      blueprintVersion: BLUEPRINT_VERSION,
    },
  });

  let count = 1;
  const children = node.children ?? [];
  for (let i = 0; i < children.length; i++) {
    count += await upsertTopic(children[i], {
      level: level + 1,
      order: i,
      parentId: topic.id,
    });
  }
  return count;
}

async function seedBlueprint(): Promise<void> {
  const weightSum = BLUEPRINT.reduce((sum, d) => sum + d.weight, 0);
  if (weightSum !== 100) {
    throw new Error(
      `Blueprint domain weights sum to ${weightSum}%, expected 100%. ` +
        `Check ccna-200-301-blueprint.ts.`
    );
  }

  let total = 0;
  for (let i = 0; i < BLUEPRINT.length; i++) {
    const domain = BLUEPRINT[i];
    total += await upsertTopic(domain, {
      level: 0,
      order: i,
      parentId: null,
      weight: domain.weight,
    });
  }

  console.log(
    `Seeded CCNA ${EXAM_CODE} v${BLUEPRINT_VERSION} blueprint: ` +
      `${BLUEPRINT.length} domains, ${total} topics total.`
  );
}

async function main(): Promise<void> {
  await seedBlueprint();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
