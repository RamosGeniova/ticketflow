import { useState } from "react";
import type { Priority, Ticket } from "../types";

interface Props {
  stageId: string;
  stages: { id: string; name: string }[];
  onClose: () => void;
  onSubmit: (data: Omit<Ticket, "id" | "pipelineId" | "createdAt">) => void;
}

const CATEGORIES = ["Bug", "Feature", "Tarea", "Soporte", "Mejora"];

export default function TicketModal({ stageId, stages, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState<Priority>("medium");
  const [selectedStage, setSelectedStage] = useState(stageId);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || undefined,
      category,
      priority,
      stageId: selectedStage,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md"
      >
        <h2 className="text-xl font-bold mb-4">Nuevo ticket</h2>

        <label className="block text-sm font-medium mb-1">Título</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)}
               className="w-full border rounded px-3 py-2 mb-3" required />

        <label className="block text-sm font-medium mb-1">Descripción</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full border rounded px-3 py-2 mb-3" rows={3} />

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-sm font-medium mb-1">Fecha límite</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                   className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Categoría</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full border rounded px-3 py-2">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-sm font-medium mb-1">Prioridad</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full border rounded px-3 py-2">
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Estado</label>
            <select value={selectedStage} onChange={(e) => setSelectedStage(e.target.value)}
                    className="w-full border rounded px-3 py-2">
              {stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded border">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded bg-indigo-600 text-white">Crear</button>
        </div>
      </form>
    </div>
  );
}
