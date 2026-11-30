'use client'
// Disparo de eventos de e-commerce no Meta Pixel e no GA4.
// Seguro quando os scripts não existem (fbq/gtag ausentes = no-op).

type FbqFn = (...args: unknown[]) => void
type GtagFn = (...args: unknown[]) => void
declare global { interface Window { fbq?: FbqFn; gtag?: GtagFn } }

const BRL = 'BRL'

type Item = { id: string; nome: string; categoria?: string | null; preco: number; qtd?: number }

function fbq(...args: unknown[]) { try { window.fbq?.(...args) } catch { /* no-op */ } }
function gtag(...args: unknown[]) { try { window.gtag?.(...args) } catch { /* no-op */ } }

export function trackViewContent(p: Item) {
  fbq('track', 'ViewContent', { content_ids: [p.id], content_name: p.nome, content_type: 'product', value: p.preco, currency: BRL })
  gtag('event', 'view_item', { currency: BRL, value: p.preco, items: [{ item_id: p.id, item_name: p.nome, item_category: p.categoria ?? undefined, price: p.preco }] })
}

export function trackAddToCart(p: Item) {
  const qtd = p.qtd ?? 1
  fbq('track', 'AddToCart', { content_ids: [p.id], content_name: p.nome, content_type: 'product', value: p.preco * qtd, currency: BRL })
  gtag('event', 'add_to_cart', { currency: BRL, value: p.preco * qtd, items: [{ item_id: p.id, item_name: p.nome, price: p.preco, quantity: qtd }] })
}

export function trackInitiateCheckout(itens: Item[], total: number) {
  fbq('track', 'InitiateCheckout', { content_ids: itens.map(i => i.id), value: total, currency: BRL, num_items: itens.reduce((s, i) => s + (i.qtd ?? 1), 0) })
  gtag('event', 'begin_checkout', { currency: BRL, value: total, items: itens.map(i => ({ item_id: i.id, item_name: i.nome, price: i.preco, quantity: i.qtd ?? 1 })) })
}

export function trackPurchase(pedidoId: string, total: number, itens: Item[]) {
  fbq('track', 'Purchase', { value: total, currency: BRL, content_ids: itens.map(i => i.id), content_type: 'product' })
  gtag('event', 'purchase', { transaction_id: pedidoId, currency: BRL, value: total, items: itens.map(i => ({ item_id: i.id, item_name: i.nome, price: i.preco, quantity: i.qtd ?? 1 })) })
}
