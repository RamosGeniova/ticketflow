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

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-orange-100 text-orange-700",
  urgent: "bg-red-100 text-red-700",
};

function Column({
  stage,
  tickets,
  onAdd,
  onDelete,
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
      className={`bg-slate-100 rounded-xl p-3 min-w-[280px] flex-1 flex flex-col ${
        isOver ? "ring-2 ring-indigo-400" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="font-semibold">{stage.name}</h3>
        <span className="text-xs bg-white rounded px-2 py-0.5">{tickets.length}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto">
        {tickets.map((t) => (
          <DraggableCard key={t.id} ticket={t} onDelete={() => onDelete(t)} />
        ))}
      </div>
      <button
        onClick={() => onAdd(stage.id)}
        className="mt-3 text-sm bg-white border border-dashed border-slate-300 rounded py-2 hover:border-indigo-500 hover:text-indigo-600"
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
    ? { transform: `translate(${transform.x}px, ${transform.y}px)`, opacity: isDragging ? 0.4 : 1 }
    : undefined;
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-lg shadow-sm border border-slate-200 p-3 cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2" {...listeners} {...attributes}>
        <h4 className="font-medium text-sm">{ticket.title}</h4>
        <span className={`text-[10px] px-2 py-0.5 rounded ${PRIORITY_COLORS[ticket.priority]}`}>
          {ticket.priority}
        </span>
      </div>
      {ticket.description && (
        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{ticket.description}</p>
      )}
      <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
        <div className="flex gap-2">
          {ticket.category && <span className="bg-slate-100 rounded px-1.5">{ticket.category}</span>}
          {ticket.dueDate && <span>📅 {ticket.dueDate}</span>}
        </div>
        <button onClick={onDelete} className="text-red-500 hover:text-red-700">✕</button>
      </div>
    </div>
  );
}

export default function KanbanPage() {
  const { id } = useParams<{ id: string }>();
  const { items: pipelines } = useRtdbList<Pipeline>("pipelines");
  const { items: tickets } = useRtdbList<Ticket>(`tickets/${id}`);
  const pipeline = pipelines.find((p) => p.id === id);

  const [addingStage, setAddingStage] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const sortedStages = useMemo(
    () => pipeline?.stages?.slice().sort((a, b) => a.order - b.order) ?? [],
    [pipeline]
  );

  if (!pipeline) return <div className="p-8">Pipeline no encontrado. <Link to="/" className="text-indigo-600">Volver</Link></div>;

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
    await moveTicketStage(pipeline.id, ticketId, overStage);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <Link to="/" className="text-sm text-indigo-600 hover:underline">← Pipelines</Link>
          <h1 className="text-2xl font-bold">{pipeline.name}</h1>
          {pipeline.description && <p className="text-sm text-slate-500">{pipeline.description}</p>}
        </div>
      </div>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto flex-1 pb-4">
          {sortedStages.map((stage) => (
            <Column
              key={stage.id}
              stage={stage}
              tickets={tickets.filter((t) => t.stageId === stage.id)}
              onAdd={setAddingStage}
              onDelete={(t) => deleteTicket(pipeline.id, t.id)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTicket && (
            <div className="bg-white rounded-lg shadow-lg border-2 border-indigo-400 p-3 w-64 rotate-2">
              <h4 className="font-medium text-sm">{activeTicket.title}</h4>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {addingStage && (
        <TicketModal
          stageId={addingStage}
          stages={sortedStages}
          onClose={() => setAddingStage(null)}
          onSubmit={async (data) => {
            await createTicket({ ...data, pipelineId: pipeline.id, createdAt: Date.now() });
            setAddingStage(null);
          }}
        />
      )}
    </div>
  );
}
