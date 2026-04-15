import { useState } from "react";
import { Link } from "react-router-dom";
import { useRtdbList } from "../hooks/useRtdb";
import type { Pipeline } from "../types";
import { createPipeline, deletePipeline } from "../api";
import PipelineModal from "../components/PipelineModal";

export default function PipelinesPage() {
  const { items: pipelines, loading } = useRtdbList<Pipeline>("pipelines");
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Pipelines</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow"
        >
          + Nuevo pipeline
        </button>
      </div>

      {loading && <p>Cargando…</p>}

      {!loading && pipelines.length === 0 && (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500">
          No hay pipelines todavía. Crea el primero para empezar.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pipelines.map((p) => (
          <div key={p.id} className="bg-white rounded-xl shadow p-5 border border-slate-200">
            <div className="flex items-start justify-between">
              <Link to={`/pipeline/${p.id}`} className="text-lg font-semibold text-indigo-700 hover:underline">
                {p.name}
              </Link>
              <button
                onClick={() => {
                  if (confirm(`¿Borrar pipeline "${p.name}" y sus tickets?`)) deletePipeline(p.id);
                }}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Borrar
              </button>
            </div>
            {p.description && <p className="text-sm text-slate-500 mt-1">{p.description}</p>}
            <div className="mt-3 flex flex-wrap gap-1">
              {p.stages?.map((s) => (
                <span key={s.id} className="text-xs bg-slate-100 rounded px-2 py-0.5">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <PipelineModal
          onClose={() => setModalOpen(false)}
          onSubmit={async (data) => {
            await createPipeline({ ...data, createdAt: Date.now() });
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
