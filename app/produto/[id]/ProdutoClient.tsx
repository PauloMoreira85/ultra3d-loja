'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import WhatsAppButton from '@/components/WhatsAppButton'
import { brl, esgotado, type Produto } from '@/lib/supabase'
import { useCart } from '@/lib/cart'
import { trackViewContent, trackAddToCart } from '@/lib/track'

export default function ProdutoClient({ produto, categoriaNome }: { produto: Produto; categoriaNome: string | null }) {
  const { add, count } = useCart()
  const [add0k, setAdd0k] = useState(false)
  const [zoom, setZoom] = useState(false)
  const out = esgotado(produto)

  useEffect(() => {
    trackViewContent({ id: produto.id, nome: produto.nome, categoria: categoriaNome, preco: produto.preco })
  }, [produto.id, produto.nome, produto.preco, categoriaNome])

  // Esc fecha a foto ampliada
  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoom(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  const dims = [produto.comprimento_cm, produto.largura_cm, produto.altura_cm].filter(v => v != null && v > 0)
  const medida = dims.length === 3 ? `${produto.comprimento_cm} × ${produto.largura_cm} × ${produto.altura_cm} cm` : null

  // Cuidados específicos por categoria (evita "use um recipiente" numa luminária).
  const cat = (categoriaNome || '').toLowerCase()
  const cuidados = cat.includes('lumin')
    ? 'Peça impressa em 3D sob demanda. Use lâmpada LED (baixo calor) e evite deixar no sol direto por longos períodos. Limpe com pano seco ou levemente úmido.'
    : cat.includes('vaso')
    ? 'Peça impressa em 3D sob demanda. Para plantas, use um copo ou recipiente interno para a água — a peça é decorativa e não é 100% estanque. Evite sol forte e calor; limpe com pano úmido.'
    : 'Peça impressa em 3D sob demanda. Evite sol forte e fontes de calor (carro fechado, lava-louças). Limpe com um pano seco ou levemente úmido.'

  function adicionar() {
    add(produto)
    trackAddToCart({ id: produto.id, nome: produto.nome, categoria: categoriaNome, preco: produto.preco })
    setAdd0k(true)
    setTimeout(() => setAdd0k(false), 2000)
  }

  return (
    <>
      <Header />
      <main className="max-w-5xl mx-auto px-5 pb-28 pt-6">
        {/* migalha */}
        <nav className="text-sm text-[#15153f]/50 mb-5">
          <Link href="/" className="hover:text-[#333389]">Catálogo</Link>
          {categoriaNome && <> <span className="mx-1">/</span> <span>{categoriaNome}</span></>}
        </nav>

        <div className="grid md:grid-cols-2 gap-8">
          {/* foto */}
          <div>
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-[#f0eee6] to-[#e6e3d8] grid place-items-center overflow-hidden">
              {produto.foto_url
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={produto.foto_url} alt={produto.nome} onClick={() => setZoom(true)} className={`h-full w-full object-cover cursor-zoom-in ${out ? 'grayscale' : ''}`} />
                : <span className="serif text-5xl text-[#C9A86A]/50">3D</span>}
            </div>
            {produto.foto_url && <p className="mt-2 text-center text-xs text-[#15153f]/40">Toque na foto para ampliar</p>}
          </div>

          {/* info */}
          <div>
            {categoriaNome && <span className="inline-block text-[11px] tracking-[0.22em] uppercase font-semibold text-[#C9A86A]">{categoriaNome}</span>}
            <h1 className="serif text-3xl sm:text-4xl font-semibold text-[#15153f] mt-2 leading-tight">{produto.nome}</h1>
            <div className="serif text-3xl font-bold text-[#333389] mt-4">{brl(produto.preco)}</div>

            {produto.descricao && <p className="mt-4 text-[15px] text-[#15153f]/70 leading-relaxed">{produto.descricao}</p>}

            {/* ficha */}
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {medida && (
                <div><dt className="text-[#15153f]/45">Medidas</dt><dd className="font-semibold text-[#15153f]">{medida}</dd></div>
              )}
              {produto.material && (
                <div><dt className="text-[#15153f]/45">Material</dt><dd className="font-semibold text-[#15153f]">{produto.material}</dd></div>
              )}
              {produto.peso_g != null && produto.peso_g > 0 && (
                <div><dt className="text-[#15153f]/45">Peso</dt><dd className="font-semibold text-[#15153f]">{produto.peso_g} g</dd></div>
              )}
              <div>
                <dt className="text-[#15153f]/45">Prazo de produção</dt>
                <dd className="font-semibold text-[#15153f]">
                  {produto.tempo_impressao_h ? `~${Math.max(1, Math.ceil(produto.tempo_impressao_h / 8))} dias úteis` : 'sob encomenda'}
                </dd>
              </div>
            </dl>

            {/* ação */}
            <div className="mt-7 flex flex-col gap-3">
              {out ? (
                <div className="rounded-xl bg-[#15153f]/5 text-center py-3 font-bold text-[#15153f]/50">Esgotado no momento</div>
              ) : (
                <button onClick={adicionar} className="rounded-xl bg-[#C9A86A] text-[#15153f] font-bold px-4 py-3.5 hover:bg-[#b8955a] active:scale-95 transition">
                  {add0k ? '✓ Adicionado ao carrinho' : 'Adicionar ao carrinho'}
                </button>
              )}
              {count > 0 && (
                <Link href="/carrinho" className="rounded-xl border-2 border-[#15153f] text-[#15153f] font-bold px-4 py-3 text-center hover:bg-[#15153f] hover:text-white transition">
                  Ver carrinho ({count})
                </Link>
              )}
            </div>

            {/* cuidados */}
            <div className="mt-7 rounded-xl bg-white border border-[#15153f]/8 p-4 text-sm text-[#15153f]/70 leading-relaxed">
              <div className="font-bold text-[#15153f] mb-1">Cuidados</div>
              {cuidados}
            </div>
          </div>
        </div>
      </main>

      <WhatsAppButton produto={produto.nome} />

      {zoom && produto.foto_url && (
        <div className="fixed inset-0 z-[60] bg-black/90 grid place-items-center p-4" onClick={() => setZoom(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={produto.foto_url} alt={produto.nome} className="max-w-full max-h-full rounded-2xl" />
          <button aria-label="Fechar" className="absolute top-4 right-6 text-white text-4xl leading-none">×</button>
        </div>
      )}
    </>
  )
}
