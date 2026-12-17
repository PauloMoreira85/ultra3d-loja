'use client'
import { useEffect, useState } from 'react'
import Galeria from '@/components/Galeria'
import Link from 'next/link'
import Header from '@/components/Header'
import WhatsAppButton from '@/components/WhatsAppButton'
import { brl, sobConsulta, esgotado, type Produto } from '@/lib/supabase'
import { useCart } from '@/lib/cart'
import { trackViewContent, trackAddToCart } from '@/lib/track'

export default function ProdutoClient({ produto, categoriaNome, midia }: { midia?: React.ComponentProps<typeof Galeria>["midia"]; produto: Produto; categoriaNome: string | null }) {
  const { add, count } = useCart()
  const [add0k, setAdd0k] = useState(false)
  const consulta = sobConsulta(produto)
  const out = esgotado(produto)

  useEffect(() => {
    trackViewContent({ id: produto.id, nome: produto.nome, categoria: categoriaNome, preco: produto.preco })
  }, [produto.id, produto.nome, produto.preco, categoriaNome])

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
      <main className="max-w-7xl mx-auto px-5 pb-28 pt-6">
        {/* migalha */}
        <nav className="text-sm text-[#15153f]/50 mb-5">
          <Link href="/" className="hover:text-[#333389]">Catálogo</Link>
          {categoriaNome && <> <span className="mx-1">/</span> <span>{categoriaNome}</span></>}
        </nav>

        <div className="lg:hidden mb-6">
          <h1 className="text-3xl font-semibold">{produto.nome}</h1>
          <div className="mt-2 font-bold">{consulta ? 'Sob consulta' : brl(produto.preco)}</div>
        </div>
        <div className="grid lg:grid-cols-[2fr_1fr] gap-8">
          <Galeria produto={produto} midia={midia}/>
          {/* info */}
          <div>
            {categoriaNome && <span className="hidden lg:inline-block text-[11px] tracking-[0.22em] uppercase font-semibold text-[#C9A86A]">{categoriaNome}</span>}
            <h1 className="hidden lg:block serif text-3xl sm:text-4xl font-semibold text-[#15153f] mt-2 leading-tight">{produto.nome}</h1>
            <div className="serif text-3xl font-bold text-[#333389] mt-4">{consulta ? 'Sob consulta' : brl(produto.preco)}</div>

            {produto.descricao && <p className="mt-4 text-[15px] text-[#15153f]/70 leading-relaxed">{produto.descricao}</p>}

            {/* ficha */}
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {medida && (
                <div><dt className="text-[#15153f]/45">Medidas de envio</dt><dd className="font-semibold text-[#15153f]">{medida}</dd></div>
              )}
              {produto.material && (
                <div><dt className="text-[#15153f]/45">Material</dt><dd className="font-semibold text-[#15153f]">{produto.material}</dd></div>
              )}
              {produto.peso_g != null && produto.peso_g > 0 && (
                <div><dt className="text-[#15153f]/45">Peso de envio</dt><dd className="font-semibold text-[#15153f]">{produto.peso_g} g</dd></div>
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
              {consulta ? <a href="https://www.instagram.com/ultra3d.brasil/" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#15153f] text-white font-bold p-4 text-center">Consultar pelo Instagram ↗</a> : out ? (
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

    </>
  )
}
