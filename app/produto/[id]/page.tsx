import acervo from '@/lib/colecoes.json'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fetchProduto, fetchProdutoIds } from '@/lib/supabaseServer'
import { brl, sobConsulta } from '@/lib/supabase'
import ProdutoClient from './ProdutoClient'

export const revalidate = 300 // ISR: páginas de produto revalidam a cada 5 min

export async function generateStaticParams() {
  try { return (await fetchProdutoIds()).map(id => ({ id })) } catch { return [] }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const data = await fetchProduto(id).catch(() => null)
  if (!data) return { title: 'Produto — Ultra 3D Brasil' }
  const { produto } = data
  const desc = produto.descricao || `${produto.nome} em impressão 3D — ${sobConsulta(produto) ? 'Sob consulta' : brl(produto.preco)}. Ultra 3D Brasil, Maringá/PR.`
  return {
    title: `${produto.nome} — Ultra 3D Brasil`,
    description: desc,
    openGraph: {
      title: produto.nome,
      description: desc,
      images: produto.foto_url ? [{ url: produto.foto_url }] : undefined,
      type: 'website',
    },
  }
}

export default async function ProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await fetchProduto(id).catch(() => null)
  if (!data) notFound()
  return <ProdutoClient midia={acervo.rows.find(r=>r.id===id)} produto={data.produto} categoriaNome={data.categoriaNome} />
}
