import { fetchCatalogo } from '@/lib/supabaseServer'
import { demoCategorias, demoProdutos } from '@/lib/demo'
import CatalogoClient from './CatalogoClient'
import BannerNatal from '@/components/BannerNatal'

// Catálogo renderizado no servidor com ISR: a página chega pronta ao navegador
// (sem "Carregando…"), e revalida periodicamente para refletir mudanças do admin.
export const revalidate = 120 // segundos

export default async function Catalogo() {
  let cats, prods, demo = false
  try {
    const data = await fetchCatalogo()
    if (data.prods.length === 0) { cats = demoCategorias; prods = demoProdutos; demo = true }
    else { cats = data.cats; prods = data.prods }
  } catch {
    cats = demoCategorias; prods = demoProdutos; demo = true
  }
  return <><BannerNatal /><CatalogoClient cats={cats} prods={prods} demo={demo} /></>
}
