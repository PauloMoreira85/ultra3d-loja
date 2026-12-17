import { fetchCatalogo } from '@/lib/supabaseServer'
import acervo from '@/lib/colecoes.json'
import CatalogoClient from './CatalogoClient'
import BannerNatal from '@/components/BannerNatal'

// Catálogo renderizado no servidor com ISR: a página chega pronta ao navegador
// (sem "Carregando…"), e revalida periodicamente para refletir mudanças do admin.
export const revalidate = 120 // segundos

export default async function Catalogo() {
  const { cats, prods } = await fetchCatalogo()
  const giros = new Map(acervo.rows.map(p=>[p.id,p.parcial ? 'partial' : 'full']))
  return <><BannerNatal /><CatalogoClient cats={cats} prods={prods.map(p=>({...p,giro:giros.get(p.id)}))} /></>
}
