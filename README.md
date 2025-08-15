# INGAP — GitHub Ready

Incluye endpoints:
- `POST /api/quotes/next-number` → genera correlativo `COT-YYYY-####`
- `POST /api/quotes/[id]/send` → envía correo con HTML + PDF adjunto
- `POST /api/quotes/[id]/accept` → acepta cotización
- `GET /api/quotes/[id]/pdf` → PDF
- `POST /api/quotes/[id]/convert` → convierte a Proyecto

## Ejecutar local
```
cd web
cp .env.example .env.local   # completa valores
npm i
npm run dev
```

## GitHub Actions
Al hacer push a `main`, corre `lint`, `build` y `test` automáticamente.

> Para deploy automático a Vercel, añade el proyecto en Vercel y conecta el repo (opcional).
