import prisma from "../db/prisma";

export const getAllJobs = async () => {
  return prisma.job.findMany({
    include: {
      pipeline: true,
      event: true,
      deliveries: {
        include: {
          subscriber: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getJobById = async (id: string) => {
  return prisma.job.findUnique({
    where: { id },
    include: {
      pipeline: true,
      event: true,
      deliveries: {
        include: {
          subscriber: true,
        },
      },
    },
  });
};

export const getJobDeliveries = async (id: string) => {
  return prisma.deliveryAttempt.findMany({
    where: {
      jobId: id,
    },
    include: {
      subscriber: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};
