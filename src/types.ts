export interface PipelineStage {
  id: string;
  name: string;
  order: number;
}

export interface Pipeline {
  id: string;
  name: string;
  description?: string;
  stages: PipelineStage[];
  ownerId: string;
  createdAt: number;
}

export type Priority = "low" | "medium" | "high" | "urgent";

export interface Ticket {
  id: string;
  pipelineId: string;
  stageId: string;
  title: string;
  description?: string;
  dueDate?: string;
  category?: string;
  priority: Priority;
  ownerId: string;
  createdAt: number;
}
