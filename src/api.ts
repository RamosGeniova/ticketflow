import { push, ref, remove, set, update } from "firebase/database";
import { db } from "./firebase";
import type { Pipeline, Ticket } from "./types";

// ---------- Pipelines (scoped by user) ----------
export async function createPipeline(userId: string, p: Omit<Pipeline, "id" | "ownerId">) {
  const r = push(ref(db, `users/${userId}/pipelines`));
  await set(r, { ...p, ownerId: userId });
  return r.key!;
}
export async function updatePipeline(userId: string, id: string, patch: Partial<Pipeline>) {
  await update(ref(db, `users/${userId}/pipelines/${id}`), patch);
}
export async function deletePipeline(userId: string, id: string) {
  await remove(ref(db, `users/${userId}/pipelines/${id}`));
  await remove(ref(db, `users/${userId}/tickets/${id}`));
}

// ---------- Tickets ----------
export async function createTicket(userId: string, t: Omit<Ticket, "id" | "ownerId">) {
  const r = push(ref(db, `users/${userId}/tickets/${t.pipelineId}`));
  await set(r, { ...t, ownerId: userId });
  return r.key!;
}
export async function updateTicket(userId: string, pipelineId: string, ticketId: string, patch: Partial<Ticket>) {
  await update(ref(db, `users/${userId}/tickets/${pipelineId}/${ticketId}`), patch);
}
export async function deleteTicket(userId: string, pipelineId: string, ticketId: string) {
  await remove(ref(db, `users/${userId}/tickets/${pipelineId}/${ticketId}`));
}
export async function moveTicketStage(userId: string, pipelineId: string, ticketId: string, stageId: string) {
  await update(ref(db, `users/${userId}/tickets/${pipelineId}/${ticketId}`), { stageId });
}
