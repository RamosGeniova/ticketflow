import { push, ref, remove, set, update } from "firebase/database";
import { db } from "./firebase";
import type { Pipeline, Ticket } from "./types";

// ---------- Pipelines ----------
export async function createPipeline(p: Omit<Pipeline, "id">) {
  const r = push(ref(db, "pipelines"));
  await set(r, p);
  return r.key!;
}
export async function updatePipeline(id: string, patch: Partial<Pipeline>) {
  await update(ref(db, `pipelines/${id}`), patch);
}
export async function deletePipeline(id: string) {
  await remove(ref(db, `pipelines/${id}`));
  // also remove tickets of that pipeline
  await remove(ref(db, `tickets/${id}`));
}

// ---------- Tickets ----------
export async function createTicket(t: Omit<Ticket, "id">) {
  const r = push(ref(db, `tickets/${t.pipelineId}`));
  await set(r, t);
  return r.key!;
}
export async function updateTicket(pipelineId: string, ticketId: string, patch: Partial<Ticket>) {
  await update(ref(db, `tickets/${pipelineId}/${ticketId}`), patch);
}
export async function deleteTicket(pipelineId: string, ticketId: string) {
  await remove(ref(db, `tickets/${pipelineId}/${ticketId}`));
}
export async function moveTicketStage(pipelineId: string, ticketId: string, stageId: string) {
  await update(ref(db, `tickets/${pipelineId}/${ticketId}`), { stageId });
}
