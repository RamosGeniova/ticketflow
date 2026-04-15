import { useState } from "react";
import type { Priority, Ticket } from "../types";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import { Input, Label, Select, Textarea } from "./ui/Input";

interface Props {
  open: boolean;
  stageId: string;
  stages: { id: string; name: string }[];
  onClose: () => void;
  onSubmit: (data: Omit<Ticket, "id" | "pipelineId" | "createdAt" | "ownerId">) => Promise<void>;
}

const CATEGORIES = ["Bug", "Feature", "Tarea", "Soporte", "Mejora"];

export default function TicketModal({ open, stageId, stages, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState<Priority>("medium");
  const [selectedStage, setSelectedStage] = useState(stageId);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setTitle(""); setDescription(""); setDueDate("");
    setCategory(CATEGORIES[0]); setPriority("medium"); setSelectedStage(stageId);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || undefined,
        category, priority,
        stageId: selectedStage,
      });
      reset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title="Nuevo ticket"
      footer={
        <>
          <Button variant="secondary" onClick={() => { reset(); onClose(); }}>Cancelar</Button>
          <Button onClick={submit} disabled={saving}>{saving ? "Creando…" : "Crear ticket"}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label>Título</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Breve y claro" required autoFocus />
        </div>
        <div>
          <Label>Descripción</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Detalles, contexto, criterios…" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Fecha límite</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <Label>Categoría</Label>
            <Select value={category} onChange={(e: any) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Prioridad</Label>
            <Select value={priority} onChange={(e: any) => setPriority(e.target.value as Priority)}>
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
              <option value="urgent">Urgente</option>
            </Select>
          </div>
          <div>
            <Label>Columna</Label>
            <Select value={selectedStage} onChange={(e: any) => setSelectedStage(e.target.value)}>
              {stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </div>
        </div>
      </form>
    </Modal>
  );
}
