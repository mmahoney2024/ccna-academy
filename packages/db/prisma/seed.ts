import { PrismaClient } from "@prisma/client";
import {
  BLUEPRINT,
  BLUEPRINT_VERSION,
  EXAM_CODE,
  type BlueprintNode,
} from "./data/ccna-200-301-blueprint.js";
import { AUTHORED_QUESTIONS } from "./data/authored-questions.js";
import { GENERATED_TEMPLATES } from "./data/generated-templates.js";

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

async function seedAuthoredQuestions(): Promise<void> {
  const topics = await prisma.topic.findMany({ select: { id: true, code: true } });
  const topicIdByCode = new Map(topics.map((t) => [t.code, t.id]));

  let count = 0;
  for (const q of AUTHORED_QUESTIONS) {
    const topicId = topicIdByCode.get(q.topicCode);
    if (!topicId) {
      throw new Error(
        `Question "${q.slug}" references unknown topic code "${q.topicCode}".`
      );
    }
    if (!q.options.some((o) => o.correct)) {
      throw new Error(`Question "${q.slug}" has no correct option.`);
    }

    // Upsert the question by slug, then replace its answers so re-seeding is
    // idempotent without duplicating answer rows.
    await prisma.$transaction(async (tx) => {
      const question = await tx.question.upsert({
        where: { slug: q.slug },
        create: {
          slug: q.slug,
          topicId,
          kind: "AUTHORED",
          format: q.format,
          prompt: q.prompt,
          explanation: q.explanation,
          difficulty: q.difficulty,
          isActive: true,
          source: "seed-authored",
        },
        update: {
          topicId,
          format: q.format,
          prompt: q.prompt,
          explanation: q.explanation,
          difficulty: q.difficulty,
          isActive: true,
          source: "seed-authored",
        },
        select: { id: true },
      });

      await tx.answer.deleteMany({ where: { questionId: question.id } });
      await tx.answer.createMany({
        data: q.options.map((opt, i) => ({
          questionId: question.id,
          text: opt.text,
          isCorrect: opt.correct,
          order: i,
        })),
      });
    });
    count += 1;
  }

  console.log(`Seeded ${count} authored placeholder questions.`);
}

async function seedGeneratedTemplates(): Promise<void> {
  const topics = await prisma.topic.findMany({ select: { id: true, code: true } });
  const topicIdByCode = new Map(topics.map((t) => [t.code, t.id]));

  let count = 0;
  for (const tpl of GENERATED_TEMPLATES) {
    const topicId = topicIdByCode.get(tpl.topicCode);
    if (!topicId) {
      throw new Error(
        `Template "${tpl.slug}" references unknown topic code "${tpl.topicCode}".`
      );
    }
    await prisma.question.upsert({
      where: { slug: tpl.slug },
      create: {
        slug: tpl.slug,
        topicId,
        kind: "GENERATED",
        format: "MCQ_SINGLE",
        prompt: tpl.label,
        generatorKey: tpl.generatorKey,
        isActive: true,
        source: "seed-generator",
      },
      update: {
        topicId,
        kind: "GENERATED",
        prompt: tpl.label,
        generatorKey: tpl.generatorKey,
        isActive: true,
        source: "seed-generator",
      },
    });
    count += 1;
  }
  console.log(`Seeded ${count} generator templates.`);
}

async function main(): Promise<void> {
  await seedBlueprint();
  await seedAuthoredQuestions();
  await seedGeneratedTemplates();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
