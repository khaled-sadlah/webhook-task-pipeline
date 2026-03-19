import prisma from "../db/prisma";
import crypto from "crypto";
import { Prisma } from "@prisma/client";

type CreatePipelineInput = {
  name: string;
  actionType: string;
  actionConfig: Prisma.InputJsonValue;
  subscribers: { targetUrl: string }[];
};

type UpdatePipelineInput = {
  name?: string;
  actionType?: string;
  actionConfig?: Prisma.InputJsonValue;
  subscribers?: { targetUrl: string }[];
};

export const createPipeline = async (input: CreatePipelineInput) => {
  const webhookToken = crypto.randomBytes(12).toString("hex");

  const pipeline = await prisma.pipeline.create({
    data: {
      name: input.name,
      actionType: input.actionType,
      actionConfig: input.actionConfig,
      webhookToken,
      subscribers: {
        create: input.subscribers.map((subscriber) => ({
          targetUrl: subscriber.targetUrl,
        })),
      },
    },
    include: {
      subscribers: true,
    },
  });

  return pipeline;
};

export const getAllPipelines = async () => {
  return prisma.pipeline.findMany({
    include: {
      subscribers: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getPipelineById = async (id: string) => {
  return prisma.pipeline.findUnique({
    where: { id },
    include: {
      subscribers: true,
      events: true,
      jobs: true,
    },
  });
};

export const updatePipelineById = async (id: string, data: UpdatePipelineInput) => {
  if (data.subscribers) {
    const existingSubscribers = await prisma.subscriber.findMany({
      where: { pipelineId: id },
      select: { id: true },
    });

    const subscriberIds = existingSubscribers.map((subscriber) => subscriber.id);

    if (subscriberIds.length > 0) {
      await prisma.deliveryAttempt.deleteMany({
        where: {
          subscriberId: {
            in: subscriberIds,
          },
        },
      });
    }

    await prisma.subscriber.deleteMany({
      where: { pipelineId: id },
    });
  }

  return prisma.pipeline.update({
    where: { id },
    data: {
      name: data.name,
      actionType: data.actionType,
      actionConfig: data.actionConfig,
      subscribers: data.subscribers
        ? {
            create: data.subscribers.map((subscriber) => ({
              targetUrl: subscriber.targetUrl,
            })),
          }
        : undefined,
    },
    include: {
      subscribers: true,
    },
  });
};

export const deletePipelineById = async (id: string) => {
  await prisma.deliveryAttempt.deleteMany({
    where: {
      job: {
        pipelineId: id,
      },
    },
  });

  await prisma.job.deleteMany({
    where: {
      pipelineId: id,
    },
  });

  await prisma.webhookEvent.deleteMany({
    where: {
      pipelineId: id,
    },
  });

  await prisma.subscriber.deleteMany({
    where: {
      pipelineId: id,
    },
  });

  return prisma.pipeline.delete({
    where: { id },
  });
};
