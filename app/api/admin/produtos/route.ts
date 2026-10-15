import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabaseServer'
import { isStaff } from '@/lib/adminAuth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function svc() {
  try { return { service: createServiceClient() } }
  catch { return { erro: 'Banco não configurado no Vercel.' } }
}

// GET → lista TODOS os produtos (inclui inativos) p/ o admin gerenciar o catálogo
export async function GET(req: Request) {
  if (!isStaff(req)) return NextResponse.json({ error: 'não autorizado' }, { status: 401 })
  const { service, erro } = svc()
  if (!service) return NextResponse.json({ error: erro }, { status: 503 })
  const { data, error } = await service.from('produtos').select('*').order('ordem').order('nome')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ produtos: data ?? [] })
}

// POST → cria produto novo
export async function POST(req: Request) {
  if (!isStaff(req)) return NextResponse.json({ error: 'não autorizado' }, { status: 401 })
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'JSON inválido' }, { status: 400 }) }
  const nome = String(body.nome || '').trim()
  if (nome.length < 2) return NextResponse.json({ error: 'nome muito curto' }, { status: 422 })

  const novo: Record<string, unknown> = {
    nome,
    descricao: body.descricao ? String(body.descricao) : null,
    preco: Number(body.preco) || 0,
    categoria_id: body.categoria_id || null,
    foto_url: body.foto_url ? String(body.foto_url) : null,
    sku: body.sku ? String(body.sku) : null,
    material: body.material ? String(body.material) : null,
    estoque: body.estoque === '' || body.estoque == null ? null : Number(body.estoque),
    peso_g: body.peso_g != null ? Number(body.peso_g) : 100,
    comprimento_cm: body.comprimento_cm != null ? Number(body.comprimento_cm) : 15,
    largura_cm: body.largura_cm != null ? Number(body.largura_cm) : 11,
    altura_cm: body.altura_cm != null ? Number(body.altura_cm) : 4,
    tempo_impressao_h: body.tempo_impressao_h != null ? Number(body.tempo_impressao_h) : 0,
    ativo: body.ativo === false ? false : true,
    ordem: body.ordem != null ? Number(body.ordem) : 0,
  }
  const { service, erro } = svc()
  if (!service) return NextResponse.json({ error: erro }, { status: 503 })
  const { data, error } = await service.from('produtos').insert(novo).select('id').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, id: data?.id })
}
