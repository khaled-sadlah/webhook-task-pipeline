import prisma from "../db/prisma";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const deliverToSubscribers = async (jobId: string, result: any) => {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      pipeline: {
        include: {
          subscribers: true,
        },
      },
    },
  });

  if (!job) {
    throw new Error("Job not found");
  }

  for (const subscriber of job.pipeline.subscribers) {
    let delivered = false;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(subscriber.targetUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(result),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        await prisma.deliveryAttempt.create({
          data: {
            jobId: job.id,
            subscriberId: subscriber.id,
            attempt,
            status: "success",
            responseCode: response.status,
          },
        });

        delivered = true;
        break;
      } catch (error: any) {
        await prisma.deliveryAttempt.create({
          data: {
            jobId: job.id,
            subscriberId: subscriber.id,
            attempt,
            status: "failed",
            error: error.message,
          },
        });

        if (attempt < 3) {
          await wait(2000);
        }
      }
    }

    if (!delivered) {
      console.log(`Delivery failed for subscriber ${subscriber.targetUrl}`);
    }
  }
};
