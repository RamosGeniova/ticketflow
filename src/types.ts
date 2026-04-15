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
  createdAt: number;
}

export type Priority = "low" | "medium" | "high" | "urgent";

export interface Ticket {
  id: string;
  pipelineId: string;
  stageId: string;
  title: string;
  description?: string;
  dueDate?: string; // ISO
  category?: string;
  priority: Priority;
  createdAt: number;
}
