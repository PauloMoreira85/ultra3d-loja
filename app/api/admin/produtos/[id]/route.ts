import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabaseServer'
import { isStaff, isDono } from '@/lib/adminAuth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const CAMPOS = new Set([
  'nome', 'descricao', 'preco', 'categoria_id', 'foto_url', 'sku', 'material',
  'peso_g', 'tempo_impressao_h', 'comprimento_cm', 'largura_cm', 'altura_cm',
  'ativo', 'estoque', 'ordem',
])
const NUM = new Set(['preco', 'peso_g', 'tempo_impressao_h', 'comprimento_cm', 'largura_cm', 'altura_cm', 'ordem'])

// PATCH /api/admin/produtos/:id → edita dados do produto (catálogo + custo/preço)
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isStaff(req)) return NextResponse.json({ error: 'não autorizado' }, { status: 401 })
  const { id } = await ctx.params
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'JSON inválido' }, { status: 400 }) }
  const patch: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(body)) {
    if (!CAMPOS.has(k)) continue
    if (k === 'estoque') patch[k] = v === '' || v == null ? null : Number(v)
    else if (NUM.has(k)) patch[k] = Number(v)
    else patch[k] = v
  }
  if (!Object.keys(patch).length) return NextResponse.json({ error: 'nada a atualizar' }, { status: 422 })

  let service
  try { service = createServiceClient() } catch { return NextResponse.json({ error: 'Banco não configurado no Vercel.' }, { status: 503 }) }
  const { error } = await service.from('produtos').update(patch).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

// DELETE /api/admin/produtos/:id → apaga produto (só dono)
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isDono(req)) return NextResponse.json({ error: 'só o dono pode apagar' }, { status: 403 })
  const { id } = await ctx.params
  let service
  try { service = createServiceClient() } catch { return NextResponse.json({ error: 'Banco não configurado no Vercel.' }, { status: 503 }) }
  const { error } = await service.from('produtos').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
