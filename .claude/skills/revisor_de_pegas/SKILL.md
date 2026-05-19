---
name: revisor_de_pegas
description: Revisa y corrige filas de la tabla `job_opportunities` en Supabase contra la URL real de cada oferta. Úsala cuando el usuario pida revisar pegas/ofertas, validar datos contra la fuente, corregir work_mode/location/requirements, o auditar el trabajo del agente que pobló la tabla. El proyecto Supabase es `zvwrxqqcmjgazlyewiia` y Codex revisará el resultado al terminar.
---

# revisor_de_pegas

Skill para auditar la tabla `job_opportunities` del proyecto Supabase `zvwrxqqcmjgazlyewiia`. Las filas vienen de un agente poco confiable, así que cada una se valida contra su `url` original y se corrige cuando hace falta.

## Contexto

- **Proyecto Supabase**: `zvwrxqqcmjgazlyewiia` (acceder vía MCP de Supabase).
- **Tabla**: `job_opportunities`.
- **Fuente de verdad**: la `url` de cada fila (la oferta publicada).
- **Quién revisará tu trabajo**: Codex. Deja un resumen claro de qué cambiaste en cada fila para que pueda auditarlo.

## Campos críticos a validar

Estos tres son los que más fallan y los que hay que dejar perfectos:

1. **`work_mode`** — remoto / híbrido / presencial. Debe coincidir con lo que dice la oferta.
2. **`location`** — ciudad/región/país tal como aparece en la fuente. No genérica.
3. **`requirements`** — lista completa de requisitos reales. No resumida ni inventada.

Revisa también el resto de campos por consistencia general (título, empresa, salario, etc.), pero no inventes datos que la oferta no diga explícitamente.

## Flujo de trabajo

1. **Seleccionar filas a revisar.**
   - Por defecto, priorizar las que tienen `updated_at` más antiguo (o `NULL`).
   - Si el usuario pide otro criterio (por id, por estado, por empresa…), respetarlo.
   - Procesar en lotes pequeños (p.ej. 5–10) para no perder trazabilidad.

2. **Para cada fila:**
   - Leer la fila completa desde Supabase.
   - Hacer fetch de la `url` y leer el contenido real de la oferta.
   - Comparar campo por campo, con foco en `work_mode`, `location`, `requirements`.
   - Si hay discrepancias, preparar un `UPDATE` con los valores correctos.
   - Si la URL devuelve 404, redirige a una lista, o la oferta fue retirada: **no inventar**. Anotarlo en la bitácora y, si existe un campo apropiado (p.ej. `notas` o `por_que_no`), dejar constancia; si no, solo reportarlo al usuario.
   - Tras la revisión (con o sin cambios), actualizar `updated_at = now()` para marcar la fila como auditada.

3. **Bitácora para Codex.**
   Al terminar el lote, devolver al usuario una tabla resumen con:
   - `id` de la fila.
   - URL.
   - Cambios aplicados (campo → valor antiguo → valor nuevo) o `sin cambios`.
   - Incidencias (URL caída, oferta retirada, ambigüedad, etc.).

## Reglas

- **No inventar.** Si la oferta no dice algo explícitamente, no lo escribas en la tabla.
- **No tocar campos sin evidencia.** Si una sospecha no se confirma en la fuente, déjala como está.
- **Siempre actualizar `updated_at`** cuando termines de revisar una fila, incluso si no hubo cambios — es la marca de "auditada".
- **Solo modificar filas con permiso implícito del flujo.** No borrar filas; esta skill solo audita y corrige.
- **Una fila a la vez por escritura.** Cada `UPDATE` apunta a un `id` específico para que Codex pueda revisar diff por diff.

## Herramientas MCP de Supabase típicas

Usar las herramientas del MCP de Supabase ya conectado. Operaciones esperadas:

- `execute_sql` con `SELECT … FROM job_opportunities WHERE … ORDER BY updated_at NULLS FIRST LIMIT N` para listar candidatas.
- `execute_sql` con `UPDATE job_opportunities SET … , updated_at = now() WHERE id = '<id>'` para aplicar correcciones.
- Antes de cualquier `UPDATE` masivo o destructivo, confirmar con el usuario.

## Plantilla de UPDATE

```sql
UPDATE job_opportunities
SET
  work_mode    = '<valor corregido>',
  location     = '<valor corregido>',
  requirements = '<valor corregido>',
  updated_at   = now()
WHERE id = '<uuid>';
```

Incluir solo las columnas que realmente cambian. `updated_at` siempre se setea.

## Plantilla de reporte final

```
Revisadas: N filas

| id | url | cambios | incidencias |
|----|-----|---------|-------------|
| …  | …   | …       | …           |

Listo para que Codex revise.
```
