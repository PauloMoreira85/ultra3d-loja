import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Categoria, Produto } from './supabase'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://feonykqatexoplqtpqla.supabase.co'
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZlb255a3FhdGV4b3BscXRwcWxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc5MjE1MzUsImV4cCI6MjEwMzQ5NzUzNX0.L5RykORCBJjyjc6t3yEG2yoV2b6k1CpsBtmZaNHME1c'

function publicClient(): SupabaseClient {
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ANON
  return createClient(url, anon, { auth: { persistSession: false } })
}

/** Catálogo público (categorias + produtos ativos) lido no servidor para renderização/ISR. */
export async function fetchCatalogo(): Promise<{ cats: Categoria[]; prods: Produto[] }> {
  const sb = publicClient()
  const [c, p] = await Promise.all([
    sb.from('categorias').select('*').eq('ativo', true).order('ordem'),
    sb.from('produtos').select('*').eq('ativo', true).order('ordem'),
  ])
  if (c.error || p.error) throw Error("Falha ao ler o catálogo")
  return { cats: (c.data ?? []) as Categoria[], prods: (p.data ?? []) as Produto[] }
}

/** Um produto ativo + nome da categoria, para a página de produto (ISR). null se não existir. */
export async function fetchProduto(id: string): Promise<{ produto: Produto; categoriaNome: string | null } | null> {
  const sb = publicClient()
  const { data } = await sb.from('produtos').select('*').eq('id', id).eq('ativo', true).maybeSingle()
  if (!data) return null
  const produto = data as Produto
  let categoriaNome: string | null = null
  if (produto.categoria_id) {
    const { data: cat } = await sb.from('categorias').select('nome').eq('id', produto.categoria_id).maybeSingle()
    categoriaNome = (cat?.nome as string) ?? null
  }
  return { produto, categoriaNome }
}

/** IDs dos produtos ativos, para pré-gerar as páginas de produto (generateStaticParams). */
export async function fetchProdutoIds(): Promise<string[]> {
  const sb = publicClient()
  const { data } = await sb.from('produtos').select('id').eq('ativo', true)
  return ((data ?? []) as { id: string }[]).map(p => p.id)
}

/** Client com service role — ignora RLS. Só no servidor (webhook, rotas de API, PDV). */
export function createServiceClient(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY não configurada')
  return createClient(url, key, { auth: { persistSession: false } })
}

/** Client autenticado como o usuário (RLS aplica) a partir do token do request. */
export function createUserClient(accessToken: string): SupabaseClient {
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ANON
  return createClient(url, anon, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  })
}
