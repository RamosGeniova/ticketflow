import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import PipelinesPage from "./pages/PipelinesPage";
import KanbanPage from "./pages/KanbanPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-full flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-3">
          <Link to="/" className="font-bold text-indigo-700 text-lg">🎫 TicketFlow</Link>
        </header>
        <main className="flex-1 min-h-0">
          <Routes>
            <Route path="/" element={<PipelinesPage />} />
            <Route path="/pipeline/:id" element={<KanbanPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
