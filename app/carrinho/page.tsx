'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import { brl } from '@/lib/supabase'
import { useCart } from '@/lib/cart'

type Opcao = { id: number; nome: string; empresa: string; preco: number; prazo: number }

export default function Carrinho() {
  const { items, setQtd, remove } = useCart()
  const router = useRouter()
  const [indo, setIndo] = useState(false)
  const subtotal = items.reduce((s, x) => s + x.produto.preco * x.qtd, 0)

  // Frete por CEP já no carrinho (evita a surpresa no checkout).
  const [cep, setCep] = useState('')
  const [opcoes, setOpcoes] = useState<Opcao[]>([])
  const [cotando, setCotando] = useState(false)
  const [freteMsg, setFreteMsg] = useState('')
  const [maisBarato, setMaisBarato] = useState<Opcao | null>(null)

  async function cotarFrete() {
    const c = cep.replace(/\D/g, '')
    if (c.length !== 8) { setFreteMsg('Digite um CEP válido (8 dígitos).'); return }
    setCotando(true); setFreteMsg(''); setOpcoes([]); setMaisBarato(null)
    try {
      const itens = items.map(x => ({
        peso_g: x.produto.peso_g, comprimento_cm: x.produto.comprimento_cm, largura_cm: x.produto.largura_cm,
        altura_cm: x.produto.altura_cm, quantidade: x.qtd, valor: x.produto.preco,
      }))
      const r = await fetch('/api/frete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cep: c, itens }) })
      const j = await r.json()
      if (j.opcoes?.length) {
        setOpcoes(j.opcoes)
        setMaisBarato(j.opcoes.reduce((a: Opcao, b: Opcao) => (b.preco < a.preco ? b : a)))
      } else {
        setFreteMsg('Frete automático indisponível para este CEP — combinamos o envio após o pedido.')
      }
    } catch {
      setFreteMsg('Não consegui calcular agora — você vê o frete no checkout ou falamos no WhatsApp.')
    }
    setCotando(false)
  }

  return (
    <>
      <Header />
      <main className="max-w-3xl mx-auto px-4 pb-44 pt-4">
        <h1 className="text-3xl font-extrabold mb-4 text-[#333389]">Seu carrinho</h1>

        {items.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#E7DFCF] p-8 text-center">
            <p className="text-[#6f6d86]">Seu carrinho está vazio.</p>
            <Link href="/" className="inline-block mt-4 rounded-lg bg-[#C9A86A] text-[#333389] font-bold px-5 py-2.5">Ver catálogo</Link>
          </div>
        ) : (
          <>
            <div className="grid gap-2.5">
              {items.map(({ produto: p, qtd, opcoes }) => {
                const linha = `${p.id}|${opcoes ?? ''}`
                return (
                  <div key={linha} className="flex items-center gap-3 rounded-xl bg-white border border-[#E7DFCF] p-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold leading-tight text-[#333389]">{p.nome}</div>
                      <div className="text-sm text-[#C9A86A] font-bold mt-0.5">{brl(p.preco)}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setQtd(linha, qtd - 1)} className="h-8 w-8 rounded-lg bg-[#faf9f5] border border-[#E7DFCF] font-bold text-lg leading-none">−</button>
                      <span className="w-6 text-center font-bold">{qtd}</span>
                      <button onClick={() => setQtd(linha, qtd + 1)} className="h-8 w-8 rounded-lg bg-[#faf9f5] border border-[#E7DFCF] font-bold text-lg leading-none">+</button>
                    </div>
                    <div className="w-20 text-right font-extrabold text-[#333389]">{brl(p.preco * qtd)}</div>
                    <button onClick={() => remove(linha)} className="text-[#b3462b] text-lg" aria-label="Remover">✕</button>
                  </div>
                )
              })}
            </div>

            {/* Calcular frete pelo CEP */}
            <div className="mt-4 rounded-xl bg-white border border-[#E7DFCF] p-4">
              <div className="font-bold text-[#333389] mb-2">Calcule o frete e o prazo</div>
              <div className="flex gap-2">
                <input
                  value={cep}
                  onChange={e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); setCep(d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d) }}
                  onKeyDown={e => { if (e.key === 'Enter') cotarFrete() }}
                  inputMode="numeric"
                  maxLength={9}
                  placeholder="Digite seu CEP"
                  className="flex-1 rounded-lg border border-[#15153f]/15 px-3 py-2.5 outline-none focus:border-[#C9A86A]"
                />
                <button onClick={cotarFrete} disabled={cotando} className="rounded-lg bg-[#333389] text-white font-bold px-4 py-2.5 hover:bg-[#15153f] active:scale-95 transition disabled:opacity-60">
                  {cotando ? '…' : 'Calcular'}
                </button>
              </div>

              {opcoes.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {opcoes.map(o => (
                    <li key={o.id} className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${maisBarato?.id === o.id ? 'border-[#C9A86A] bg-[#C9A86A]/5' : 'border-[#15153f]/12'}`}>
                      <span>{o.empresa} {o.nome} <span className="text-[#15153f]/45">· {o.prazo} dias úteis</span></span>
                      <span className="font-bold text-[#333389]">{brl(o.preco)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {freteMsg && <p className="mt-2 text-xs text-[#b7791f]">{freteMsg}</p>}
              <p className="mt-2 text-xs text-[#6f6d86]">Ou retire grátis em Maringá/PR — escolha no próximo passo.</p>
            </div>
          </>
        )}
      </main>

      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[#333389] bg-[#faf9f5] p-4">
          <div className="max-w-3xl mx-auto">
            {subtotal < 300 && (
              <div className="mb-2 rounded-lg bg-[#C9A86A]/15 text-[#15153f] text-xs font-semibold text-center py-1.5 px-2">
                Faltam {brl(300 - subtotal)} para o frete grátis 🚚
              </div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-[#333389]"><span>Subtotal</span><span>{brl(subtotal)}</span></div>
            {maisBarato && (
              <div className="flex justify-between text-sm text-[#6f6d86] mt-0.5">
                <span>Frete a partir de</span><span>{brl(maisBarato.preco)} · {maisBarato.prazo} dias</span>
              </div>
            )}
            <button
              onClick={() => { setIndo(true); router.push('/checkout') }}
              disabled={indo}
              className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl bg-[#15153f] text-white font-bold px-4 py-3 hover:bg-[#333389] active:scale-95 transition disabled:opacity-80 disabled:active:scale-100"
            >
              {indo && <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />}
              {indo ? 'Indo para o pagamento…' : 'Finalizar compra →'}
            </button>
            <p className="text-center text-[11px] text-[#6f6d86] mt-2">Pagamento por Pix, boleto ou cartão.</p>
          </div>
        </div>
      )}
    </>
  )
}
