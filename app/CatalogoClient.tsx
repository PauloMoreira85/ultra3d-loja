'use client'
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import { brl, sobConsulta, esgotado, type Produto, type Categoria } from '@/lib/supabase'
import { useCart } from '@/lib/cart'
import { trackAddToCart } from '@/lib/track'

type Peca = Produto & {giro?:string}
const normalizar = (s:string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const destaques = ['animais-busto-de-lobo.webp','vasos-vaso-axis.webp','luminarias-luminaria-cogumelo-canelado.webp','estatuas-busto-deusa-atena.webp']

export default function CatalogoClient({ cats, prods }: { cats: Categoria[]; prods: Peca[] }) {
  const { add, count, items } = useCart()
  const [cat, selecionar] = useState('')
  const [busca, buscar] = useState('')
  const [pronta, comprar] = useState(false)
  const total = items.reduce((s,x)=>s+x.produto.preco*x.qtd,0)
  const nomes = new Map(cats.map(c=>[c.id,c.nome]))
  const categoria = (p:Peca) => nomes.get(p.categoria_id||'') || ''
  const destaque = (p:Peca) => destaques.indexOf(p.foto_url?.split('/').pop()||'')
  const grupos = cats.filter(c=>prods.some(p=>p.categoria_id===c.id))
  const filtrados = prods.filter(p=>(!cat || p.categoria_id===cat)
    && (!pronta || (!sobConsulta(p)&&!esgotado(p)))
    && normalizar(p.nome+' '+categoria(p)).includes(normalizar(busca)))
  if (!cat && !busca) filtrados.sort((a,b)=>(destaque(a)+5)%5-(destaque(b)+5)%5)
  return (<>
    <Header/>
    <main className="max-w-7xl mx-auto px-4 sm:px-8 pb-32">
      <section className="pt-9 sm:pt-14 pb-7 sm:flex justify-between items-end">
        <div>
          <p className="uppercase tracking-[.24em] text-[10px] font-bold text-[#886735]">Ultra 3D Brasil　/　Maringá, PR</p>
          <h1 className="text-5xl sm:text-7xl mt-2">{nomes.get(cat)||'Coleções'} <sup className="text-xl italic">{filtrados.length}</sup></h1>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <input className="border-b py-2 w-full sm:w-56" aria-label="Buscar peça" type="search" placeholder="Buscar peça ou coleção" value={busca} onChange={e=>buscar(e.target.value)}/>
          <label className="flex gap-2 items-center cursor-pointer"><input type="checkbox" className="accent-[#15153f]" checked={pronta} onChange={e=>comprar(e.target.checked)}/>Só para compra</label>
        </div>
      </section>
      <nav aria-label="Coleções" className="sticky top-[70px] z-20 bg-[#faf9f5] border-y border-black/15 mb-7">
        <div className="flex overflow-x-auto sm:flex-wrap gap-x-5 text-sm">
          {[{id:'',nome:'Todas'},...grupos].map(c=><button key={c.id} aria-pressed={cat===c.id} onClick={e=>{selecionar(c.id);e.currentTarget.scrollIntoView({block:'nearest',inline:'center'});window.scrollTo(0,0)}} className="cursor-pointer whitespace-nowrap py-3 border-b-2 border-transparent aria-pressed:border-[#a57c3a] aria-pressed:font-bold hover:text-[#936b2c]">{c.nome}</button>)}
        </div>
      </nav>
      {!filtrados.length && <div className="py-20 text-center">Nenhuma peça encontrada. <button className="underline" onClick={()=>{buscar('');selecionar('');comprar(false)}}>Limpar filtros</button></div>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-6 gap-y-10">
        {filtrados.map((p,i)=>{
          const url='/produto/'+p.id
          const consulta=sobConsulta(p)
          const quantidade=items.find(x=>x.produto.id===p.id)?.qtd
          return <article key={p.id} className="flex flex-col">
            <Link href={url} prefetch={false} className="group">
              <div className="overflow-hidden bg-[#eeeae2] relative aspect-square">
                {p.foto_url && <img alt={p.nome} src={p.foto_url} loading={i<4?'eager':'lazy'} className="size-full object-cover motion-safe:transition-transform duration-700 group-hover:scale-105"/>}
                {p.giro && <span className="absolute bottom-2 left-2 bg-[#15153f]/85 text-white px-2 py-1 text-[11px] rounded-full">↻ 360°{p.giro==='partial'?' parcial':''}</span>}
              </div>
              <div className="mt-4 text-[10px] tracking-[.16em] uppercase text-[#866632] font-bold">{categoria(p)}</div>
              <h2 className="text-xl sm:text-2xl leading-tight mt-1 mb-3">{p.nome}</h2>
            </Link>
            <div className="border-t border-black/15 pt-2 mt-auto flex justify-between items-center gap-1 flex-wrap text-sm font-bold">
              {consulta ? <Link href={url} prefetch={false} className="py-2">Sob consulta ↗</Link> : <>
                {brl(p.preco)}
                {esgotado(p)?'Esgotado':<button className="cursor-pointer border rounded-full px-3 py-2 hover:bg-[#15153f] hover:text-white text-xs" aria-label={'Adicionar '+p.nome} onClick={()=>{add(p);trackAddToCart({id:p.id,nome:p.nome,preco:p.preco})}}>{quantidade ? quantidade+' no carrinho +' : 'Adicionar +'}</button>}
              </>}
            </div>
          </article>
        })}
      </div>
      </main>

      {count > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#15153f]/10 bg-[#faf9f5]/95 backdrop-blur p-3">
          <Link href="/carrinho" className="max-w-5xl mx-auto flex items-center justify-between rounded-full bg-[#15153f] text-[#faf9f5] font-bold px-6 py-3.5 hover:bg-[#333389] transition">
            <span>{count} {count === 1 ? 'item' : 'itens'} no carrinho</span>
            <span className="flex items-center gap-2">{brl(total)} <span className="text-[#C9A86A]">→</span></span>
          </Link>
        </div>
      )}

    </>
  )
}
