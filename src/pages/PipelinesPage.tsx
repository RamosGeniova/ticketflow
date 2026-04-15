import { useState } from "react";
import { Link } from "react-router-dom";
import { useRtdbList } from "../hooks/useRtdb";
import type { Pipeline } from "../types";
import { createPipeline, deletePipeline } from "../api";
import PipelineModal from "../components/PipelineModal";
import Button from "../components/ui/Button";
import { useAuth } from "../auth/AuthContext";

export default function PipelinesPage() {
  const { user } = useAuth();
  const userId = user!.uid;
  const { items: pipelines, loading } = useRtdbList<Pipeline>(`users/${userId}/pipelines`);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-brand-900 tracking-tight">Pipelines</h1>
          <p className="text-sm text-brand-500 mt-1">
            Organiza tus tickets en tableros con columnas personalizadas.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <span className="text-base leading-none">+</span> Nuevo pipeline
        </Button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-white border border-brand-200 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && pipelines.length === 0 && (
        <div className="bg-white border border-dashed border-brand-300 rounded-xl p-16 text-center">
          <div className="h-12 w-12 mx-auto rounded-xl bg-brand-100 flex items-center justify-center text-brand-500 mb-4">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="5" width="6" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <rect x="10" y="5" width="6" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <rect x="17" y="5" width="4" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </div>
          <h3 className="text-base font-semibold text-brand-900">Aún no tienes pipelines</h3>
          <p className="text-sm text-brand-500 mt-1 mb-5">Crea el primero para empezar a gestionar tickets.</p>
          <Button onClick={() => setModalOpen(true)}>Crear pipeline</Button>
        </div>
      )}

      {!loading && pipelines.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pipelines.map((p) => (
            <PipelineCard key={p.id} pipeline={p} userId={userId} />
          ))}
        </div>
      )}

      <PipelineModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (data) => {
          await createPipeline(userId, { ...data, createdAt: Date.now() });
          setModalOpen(false);
        }}
      />
    </div>
  );
}

function PipelineCard({ pipeline, userId }: { pipeline: Pipeline; userId: string }) {
  const stages = pipeline.stages ?? [];
  return (
    <div className="group relative bg-white rounded-xl border border-brand-200 shadow-card hover:shadow-float hover:border-brand-300 transition-all">
      <Link to={`/pipeline/${pipeline.id}`} className="block p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-brand-900 truncate">{pipeline.name}</h3>
          <span className="text-xs text-brand-500 bg-brand-100 rounded-full px-2 py-0.5 whitespace-nowrap">
            {stages.length} col.
          </span>
        </div>
        {pipeline.description && (
          <p className="text-sm text-brand-500 mt-1.5 line-clamp-2">{pipeline.description}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {stages.slice(0, 4).map((s) => (
            <span key={s.id} className="text-xs text-brand-600 bg-brand-100 rounded px-2 py-0.5">
              {s.name}
            </span>
          ))}
          {stages.length > 4 && (
            <span className="text-xs text-brand-500 px-1">+{stages.length - 4}</span>
          )}
        </div>
      </Link>
      <button
        onClick={(e) => {
          e.preventDefault();
          if (confirm(`¿Borrar pipeline "${pipeline.name}" y todos sus tickets?`)) {
            deletePipeline(userId, pipeline.id);
          }
        }}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 h-7 w-7 flex items-center justify-center rounded-md text-brand-400 hover:text-red-600 hover:bg-red-50 transition"
        aria-label="Borrar pipeline"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 4h8M5.5 4V2.5h3V4M4 4v8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </button>
    </div>
  );
}
