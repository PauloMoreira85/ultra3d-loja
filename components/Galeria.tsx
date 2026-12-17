'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import type { Produto } from '@/lib/supabase'

type Midia = { fotos: string[], parcial?: string, nota?: string }

function Giro({ id, nome }: { id: string, nome: string }) {
  const [frames, setFrames] = useState<string[]>([])
  const [i, setI] = useState(0)
  const [erro, setErro] = useState(false)
  const [tentativa, retry] = useState(0)
  const drag = useRef({ x: 0, frame: 0 })
  useEffect(() => {
    const ac = new AbortController()
    const urls: string[] = []
    async function carregar() {
      const res = await fetch('/giros/' + id + '.bin', {signal: ac.signal})
      if (!res.ok) throw Error()
      const data = await res.arrayBuffer()
      if (ac.signal.aborted) return
      // Quantidade e tamanhos em uint32 little-endian, seguidos pelos WebP.
      const view = new DataView(data)
      const n = view.getUint32(0,true)
      if (![48,90].includes(n)) throw Error()
      let start = 4*(n+1)
      for (let j=1; j<=n; j++) {
        const end = start + view.getUint32(j*4,true)
        if (end>data.byteLength || end===start) throw Error()
        urls.push(URL.createObjectURL(new Blob([data.slice(start,end)], {type:'image/webp'})))
        start = end
      }
      setFrames(urls)
    }
    carregar().catch(() => { if (!ac.signal.aborted) setErro(true) })
    return () => { ac.abort(); urls.forEach(u => URL.revokeObjectURL(u)) }
  },[id,tentativa])
  const n = frames.length
  const girar = (v:number) => setI(((v%n)+n)%n)
  if (erro) return <button className="aspect-square w-full" onClick={()=>{setErro(false); retry(t=>t+1)}}>Recarregar giro ↻</button>
  if (!n) return <div role="status" className="aspect-square grid place-items-center">Carregando 360°…</div>
  return <>
    <img src={frames[i]} draggable={false} alt={'Modelo 3D de '+nome}
      className="w-full aspect-square object-contain cursor-grab active:cursor-grabbing touch-pan-y select-none"
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,frame:i}}}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) girar(drag.current.frame+Math.round((e.clientX-drag.current.x)*n/e.currentTarget.clientWidth))}} />
    <div className="flex items-center gap-2">
      <button className="size-10" aria-label="Girar para a esquerda" onClick={()=>girar(i-1)}>←</button>
      <input type="range" className="w-0 flex-1 accent-[#15153f]" min="0" max={n-1} value={i} aria-label="Girar modelo" onChange={e=>girar(+e.target.value)}/>
      <button className="size-10" aria-label="Girar para a direita" onClick={()=>girar(i+1)}>→</button>
    </div>
  </>
}

export default function Galeria({produto:p,midia:m}:{produto:Produto,midia?:Midia}) {
  const fotos = [p.foto_url,...m?.fotos||[]].filter((f):f is string=>!!f)
  const [foto, escolher] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  return <div className="min-w-0">
    <div className={m ? 'grid sm:grid-cols-2 gap-4' : ''}>
      {!!fotos.length && <section>
        <h2 className="text-xl mb-3">Imagem de referência</h2>
        <button className="block w-full cursor-zoom-in bg-[#eeeae2] relative" onClick={()=>dialog.current?.showModal()} aria-label="Ampliar imagem">
          <img className="w-full aspect-square object-contain" src={fotos[foto]} alt={p.nome}/>
          <span className="absolute bottom-2 right-2 bg-white rounded-full size-8 grid place-items-center">⤢</span>
        </button>
        {fotos.length>1 && <div className="flex gap-2 flex-wrap mt-2">{fotos.map((f,i)=><button key={f} onClick={()=>escolher(i)} aria-pressed={foto===i} className="aria-pressed:outline outline-offset-1"><img className="size-12 object-cover" src={f} alt={'Imagem '+(i+1)}/></button>)}</div>}
        <dialog ref={dialog} className="m-auto bg-transparent backdrop:bg-black/85" onClick={()=>dialog.current?.close()}>
          <img className="max-h-[85dvh] object-contain" alt={p.nome} src={fotos[foto]}/>
          <button aria-label="Fechar" className="absolute top-2 right-2 size-10 bg-white rounded-full text-xl">×</button>
        </dialog>
      </section>}
      {m && <section>
        <h2 className="text-xl mb-3">Modelo 360°</h2>
        <div className="bg-[#eeeae2]"><Giro key={p.id} id={p.id} nome={p.nome}/></div>
        <p className="text-xs mt-2">Arraste para girar</p>
        {m.parcial && <p className="text-sm mt-2"><strong>Vista parcial</strong> · {m.parcial}</p>}
      </section>}
    </div>
    {m?.nota && <p className="text-sm mt-5">{m.nota}</p>}
  </div>
}
