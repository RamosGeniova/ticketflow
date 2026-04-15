import { useState } from "react";
import type { Pipeline, PipelineStage } from "../types";

interface Props {
  onClose: () => void;
  onSubmit: (data: Omit<Pipeline, "id" | "createdAt">) => void;
}

const DEFAULT_STAGES = ["To Do", "In Progress", "Review", "Done"];

export default function PipelineModal({ onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [stageNames, setStageNames] = useState<string[]>(DEFAULT_STAGES);

  const addStage = () => setStageNames([...stageNames, ""]);
  const removeStage = (i: number) => setStageNames(stageNames.filter((_, idx) => idx !== i));
  const setStage = (i: number, v: string) =>
    setStageNames(stageNames.map((s, idx) => (idx === i ? v : s)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const stages: PipelineStage[] = stageNames
      .map((n) => n.trim())
      .filter(Boolean)
      .map((n, i) => ({ id: `stage_${i}_${Date.now()}`, name: n, order: i }));
    if (stages.length === 0) return;
    onSubmit({ name: name.trim(), description: description.trim(), stages });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md"
      >
        <h2 className="text-xl font-bold mb-4">Nuevo pipeline</h2>

        <label className="block text-sm font-medium mb-1">Nombre</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-3"
          required
        />

        <label className="block text-sm font-medium mb-1">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border rounded px-3 py-2 mb-3"
          rows={2}
        />

        <label className="block text-sm font-medium mb-1">Estados (columnas del Kanban)</label>
        <div className="space-y-2 mb-3">
          {stageNames.map((s, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={s}
                onChange={(e) => setStage(i, e.target.value)}
                className="flex-1 border rounded px-3 py-2"
                placeholder={`Estado ${i + 1}`}
              />
              <button
                type="button"
                onClick={() => removeStage(i)}
                className="text-red-600 text-sm px-2"
              >
                ✕
              </button>
            </div>
          ))}
          <button type="button" onClick={addStage} className="text-sm text-indigo-600">
            + Añadir estado
          </button>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded border">
            Cancelar
          </button>
          <button type="submit" className="px-4 py-2 rounded bg-indigo-600 text-white">
            Crear
          </button>
        </div>
      </form>
    </div>
  );
}
