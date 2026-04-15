import { useState } from "react";
import type { Pipeline, PipelineStage } from "../types";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import { Input, Label, Textarea } from "./ui/Input";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Pipeline, "id" | "createdAt" | "ownerId">) => Promise<void>;
}

const DEFAULT_STAGES = ["Por hacer", "En curso", "Revisión", "Hecho"];

export default function PipelineModal({ open, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [stageNames, setStageNames] = useState<string[]>(DEFAULT_STAGES);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setName(""); setDescription(""); setStageNames(DEFAULT_STAGES);
  };

  const addStage = () => setStageNames([...stageNames, ""]);
  const removeStage = (i: number) => setStageNames(stageNames.filter((_, idx) => idx !== i));
  const setStage = (i: number, v: string) =>
    setStageNames(stageNames.map((s, idx) => (idx === i ? v : s)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const stages: PipelineStage[] = stageNames
      .map((n) => n.trim())
      .filter(Boolean)
      .map((n, i) => ({ id: `stage_${i}_${Date.now()}`, name: n, order: i }));
    if (stages.length === 0) return;
    setSaving(true);
    try {
      await onSubmit({ name: name.trim(), description: description.trim(), stages });
      reset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title="Nuevo pipeline"
      footer={
        <>
          <Button variant="secondary" onClick={() => { reset(); onClose(); }}>Cancelar</Button>
          <Button onClick={submit} disabled={saving}>{saving ? "Creando…" : "Crear pipeline"}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label>Nombre</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Backlog producto" required autoFocus />
        </div>
        <div>
          <Label>Descripción (opcional)</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Para qué usarás este pipeline" />
        </div>
        <div>
          <Label>Columnas del Kanban</Label>
          <div className="space-y-2">
            {stageNames.map((s, i) => (
              <div key={i} className="flex gap-2">
                <Input value={s} onChange={(e) => setStage(i, e.target.value)} placeholder={`Columna ${i + 1}`} />
                {stageNames.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStage(i)}
                    className="h-10 w-10 flex items-center justify-center rounded-lg border border-brand-200 text-brand-400 hover:text-red-600 hover:border-red-200"
                    aria-label="Eliminar columna"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addStage} className="text-sm text-brand-700 hover:text-brand-900 font-medium">
              + Añadir columna
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
