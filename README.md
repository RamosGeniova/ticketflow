# 🎫 TicketFlow

Sistema de ticketing con **pipelines personalizables** y vista **Kanban drag & drop**.
Construido con **React + TypeScript + Vite + Firebase Realtime Database + TailwindCSS**.

## Features

- ✅ CRUD de pipelines con estados (columnas) customizables
- ✅ Vista Kanban por pipeline con drag & drop entre columnas (dnd-kit)
- ✅ Tickets con título, descripción, fecha límite, categoría y prioridad
- ✅ Sincronización en tiempo real vía Firebase Realtime Database

## Setup

1. Clona el repo e instala dependencias:
   ```bash
   npm install
   ```

2. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/),
   activa **Realtime Database** y copia las credenciales.

3. Crea un archivo `.env` a partir de `.env.example`:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_DATABASE_URL=https://<tu-proyecto>-default-rtdb.firebaseio.com
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

4. Arranca en dev:
   ```bash
   npm run dev
   ```

## Estructura

```
src/
├── api.ts              # Funciones de acceso a RTDB (pipelines + tickets)
├── firebase.ts         # Init de Firebase
├── types.ts            # Pipeline, PipelineStage, Ticket, Priority
├── hooks/useRtdb.ts    # Hook genérico para suscribir listas a RTDB
├── components/
│   ├── PipelineModal.tsx
│   └── TicketModal.tsx
└── pages/
    ├── PipelinesPage.tsx   # Lista + botón "Nuevo pipeline"
    └── KanbanPage.tsx      # Columnas por estado + drag & drop
```

## Modelo de datos (RTDB)

```
/pipelines/{pipelineId} = { name, description, stages: [...], createdAt }
/tickets/{pipelineId}/{ticketId} = { title, description, stageId, dueDate, category, priority, ... }
```
