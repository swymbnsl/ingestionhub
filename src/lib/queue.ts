import { Queue } from "bullmq";
import redis from "./redis";

export interface PipelineRunJob {
  pipelineId: string;
  runId: string;
  workspaceId: string;
}

export const pipelineQueue = new Queue<PipelineRunJob>("pipeline-runs", {
  connection: redis,
  defaultJobOptions: {
    attempts: 1,
    removeOnComplete: 100,
    removeOnFail: 200,
  },
});

export async function enqueuePipelineRun(job: PipelineRunJob) {
  return pipelineQueue.add("run", job, {
    jobId: job.runId,
  });
}
