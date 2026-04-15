import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { useRtdbList } from "../hooks/useRtdb";
import type { Pipeline, Ticket } from "../types";
import TicketModal from "../components/TicketModal";
import { createTicket, deleteTicket, moveTicketStage } from "../api";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/ui/Button";

const PRIORITY_STYLES: Record<string, { dot: string; label: string }> = {
  low:     { dot: "bg-brand-300", label: "Baja" },
  medium:  { dot: "bg-sky-400",   label: "Media" },
  high:    { dot: "bg-amber-500", label: "Alta" },
  urgent:  { dot: "bg-red-500",   label: "Urgente" },
};

function Column({
  stage, tickets, onAdd, onDelete,
}: {
  stage: { id: string; name: string };
  tickets: Ticket[];
  onAdd: (stageId: string) => void;
  onDelete: (t: Ticket) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col w-[300px] shrink-0 rounded-xl transition-colors ${
        isOver ? "bg-brand-100" : "bg-brand-100/60"
      }`}
    >
      <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-brand-800">{stage.name}</h3>
          <span className="text-xs text-brand-500 bg-white border border-brand-200 rounded-full px-2 py-0.5">
            {tickets.length}
          </span>
        </div>
        <button
          onClick={() => onAdd(stage.id)}
          className="h-6 w-6 inline-flex items-center justify-center rounded-md text-brand-500 hover:text-brand-900 hover:bg-white transition"
          aria-label="Añadir ticket"
        >+</button>
      </div>
      <div className="flex-1 px-2 pb-2 space-y-2 overflow-y-auto min-h-[100px]">
        {tickets.map((t) => (
          <DraggableCard key={t.id} ticket={t} onDelete={() => onDelete(t)} />
        ))}
        {tickets.length === 0 && (
          <div className="text-xs text-brand-400 text-center py-6 border border-dashed border-brand-200 rounded-lg mx-1">
            Sin tickets
          </div>
        )}
      </div>
      <button
        onClick={() => onAdd(stage.id)}
        className="m-2 mt-0 text-xs text-brand-500 hover:text-brand-900 py-1.5 rounded-md hover:bg-white transition"
      >
        + Añadir ticket
      </button>
    </div>
  );
}

function DraggableCard({ ticket, onDelete }: { ticket: Ticket; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ticket.id,
    data: { ticket },
  });
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)`, opacity: isDragging ? 0.3 : 1 }
    : undefined;
  const prio = PRIORITY_STYLES[ticket.priority] ?? PRIORITY_STYLES.medium;
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group bg-white rounded-lg border border-brand-200 shadow-card hover:border-brand-300 hover:shadow-float transition-all p-3 cursor-grab active:cursor-grabbing"
      {...listeners}
      {...attributes}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-sm text-brand-900 leading-snug">{ticket.title}</h4>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          onPointerDown={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 text-brand-400 hover:text-red-600 h-5 w-5 inline-flex items-center justify-center shrink-0"
          aria-label="Borrar"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
      {ticket.description && (
        <p className="text-xs text-brand-500 mt-1.5 line-clamp-2">{ticket.description}</p>
      )}
      <div className="flex items-center justify-between mt-3 text-[11px] text-brand-500">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${prio.dot}`} />
            {prio.label}
          </span>
          {ticket.category && (
            <span className="bg-brand-100 rounded px-1.5 py-0.5 text-brand-600">{ticket.category}</span>
          )}
        </div>
        {ticket.dueDate && (
          <span className="inline-flex items-center gap-1">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <rect x="1.5" y="2.5" width="9" height="8" rx="1" stroke="currentColor" strokeWidth="1"/>
              <path d="M1.5 5h9M4 1.5v2M8 1.5v2" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
            </svg>
            {new Date(ticket.dueDate).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
          </span>
        )}
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const userId = user!.uid;
  const { items: pipelines } = useRtdbList<Pipeline>(`users/${userId}/pipelines`);
  const { items: tickets } = useRtdbList<Ticket>(`users/${userId}/tickets/${id}`);
  const pipeline = pipelines.find((p) => p.id === id);

  const [addingStage, setAddingStage] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const sortedStages = useMemo(
    () => pipeline?.stages?.slice().sort((a, b) => a.order - b.order) ?? [],
    [pipeline]
  );

  if (!pipeline) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-10">
        <p className="text-brand-500">Pipeline no encontrado.</p>
        <Link to="/" className="text-brand-900 font-medium hover:underline text-sm">← Volver a pipelines</Link>
      </div>
    );
  }

  const onDragStart = (e: DragStartEvent) => {
    const t = tickets.find((x) => x.id === e.active.id);
    if (t) setActiveTicket(t);
  };

  const onDragEnd = async (e: DragEndEvent) => {
    setActiveTicket(null);
    const ticketId = e.active.id as string;
    const overStage = e.over?.id as string | undefined;
    if (!overStage) return;
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket || ticket.stageId === overStage) return;
    await moveTicketStage(userId, pipeline.id, ticketId, overStage);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="max-w-[1600px] w-full mx-auto px-6 pt-6 pb-4">
        <Link to="/" className="text-xs text-brand-500 hover:text-brand-900 inline-flex items-center gap-1 mb-2">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M7.5 3L4.5 6L7.5 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Pipelines
        </Link>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-brand-900 tracking-tight">{pipeline.name}</h1>
            {pipeline.description && (
              <p className="text-sm text-brand-500 mt-0.5">{pipeline.description}</p>
            )}
          </div>
          <Button size="sm" onClick={() => setAddingStage(sortedStages[0]?.id ?? null)}>
            + Nuevo ticket
          </Button>
        </div>
      </div>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto px-6 pb-6">
          <div className="flex gap-4 h-full min-h-[400px]">
            {sortedStages.map((stage) => (
              <Column
                key={stage.id}
                stage={stage}
                tickets={tickets.filter((t) => t.stageId === stage.id)}
                onAdd={setAddingStage}
                onDelete={(t) => deleteTicket(userId, pipeline.id, t.id)}
              />
            ))}
          </div>
        </div>
        <DragOverlay>
          {activeTicket && (
            <div className="bg-white rounded-lg shadow-float border border-brand-300 p-3 w-[280px] rotate-1">
              <h4 className="font-medium text-sm text-brand-900">{activeTicket.title}</h4>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <TicketModal
        open={addingStage !== null}
        stageId={addingStage ?? ""}
        stages={sortedStages}
        onClose={() => setAddingStage(null)}
        onSubmit={async (data) => {
          await createTicket(userId, { ...data, pipelineId: pipeline.id, createdAt: Date.now() });
          setAddingStage(null);
        }}
      />
    </div>
  );
}
