import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Header from '@/components/Header'

// Páginas de políticas (estáticas). Textos-base — ajuste prazos e condições reais.
const POLITICAS: Record<string, { titulo: string; blocos: { h?: string; p: string }[] }> = {
  trocas: {
    titulo: 'Trocas e Devoluções',
    blocos: [
      { p: 'Nossas peças são produzidas sob encomenda em impressão 3D. Ainda assim, você tem os direitos garantidos pelo Código de Defesa do Consumidor.' },
      { h: 'Direito de arrependimento', p: 'Em compras feitas pela internet, você pode desistir da compra em até 7 (sete) dias corridos após o recebimento, sem precisar justificar. Basta entrar em contato pelo WhatsApp ou e-mail. Devolvemos o valor pago, incluindo o frete, após o retorno da peça em bom estado.' },
      { h: 'Produto com defeito', p: 'Se a peça chegar com defeito de fabricação ou avaria no transporte, fale com a gente em até 7 dias com fotos. Combinamos o reparo, a troca ou o reembolso, sem custo para você.' },
      { h: 'Peças personalizadas', p: 'Itens feitos sob medida ou personalizados (cor, texto, logo) seguem o direito de arrependimento de 7 dias, mas não têm troca por simples mudança de ideia depois desse prazo, pois são produzidos exclusivamente para você.' },
      { h: 'Como solicitar', p: 'Chame no WhatsApp ou escreva para contato@ultra3dbrasil.com.br com o número do pedido. A gente orienta o passo a passo da devolução.' },
    ],
  },
  prazos: {
    titulo: 'Prazos de Produção e Entrega',
    blocos: [
      { p: 'Cada peça é impressa sob encomenda, então o prazo tem duas partes: produção + envio.' },
      { h: 'Produção', p: 'O tempo de produção aparece em cada página de produto. Em geral, varia conforme o tamanho e a complexidade da peça. Pedidos com várias peças podem levar um pouco mais.' },
      { h: 'Envio', p: 'Após pronta, a peça é postada e o prazo de entrega depende da transportadora e do seu CEP — você vê o prazo estimado no carrinho e no checkout ao calcular o frete.' },
      { h: 'Retirada em Maringá', p: 'Você pode retirar sem custo em Maringá/PR. Avisamos pelo WhatsApp assim que a peça estiver pronta.' },
      { h: 'Acompanhamento', p: 'Enviamos atualizações do seu pedido pelo WhatsApp. Qualquer dúvida sobre prazo, é só chamar.' },
    ],
  },
  privacidade: {
    titulo: 'Política de Privacidade',
    blocos: [
      { p: 'Respeitamos a sua privacidade e seguimos a Lei Geral de Proteção de Dados (LGPD).' },
      { h: 'Quais dados coletamos', p: 'Coletamos apenas o necessário para processar seu pedido: nome, contato (WhatsApp/e-mail), CPF (para a nota fiscal e a cobrança) e endereço de entrega.' },
      { h: 'Como usamos', p: 'Usamos seus dados para produzir e entregar o pedido, emitir a nota fiscal, processar o pagamento e manter contato sobre a compra. Não vendemos nem compartilhamos seus dados para fins de marketing de terceiros.' },
      { h: 'Pagamento', p: 'Os pagamentos são processados por nosso provedor (Asaas). Os dados de cartão são tratados pelo provedor de pagamento, não ficam armazenados em nossos servidores.' },
      { h: 'Seus direitos', p: 'Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento pelo e-mail contato@ultra3dbrasil.com.br.' },
    ],
  },
}

export function generateStaticParams() {
  return Object.keys(POLITICAS).map(slug => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const pol = POLITICAS[slug]
  return { title: pol ? `${pol.titulo} — Ultra 3D Brasil` : 'Ultra 3D Brasil' }
}

export default async function Politica({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pol = POLITICAS[slug]
  if (!pol) notFound()
  return (
    <>
      <Header />
      <main className="max-w-2xl mx-auto px-5 py-10">
        <h1 className="serif text-3xl font-semibold text-[#15153f] mb-6">{pol.titulo}</h1>
        <div className="space-y-5">
          {pol.blocos.map((b, i) => (
            <div key={i}>
              {b.h && <h2 className="font-bold text-[#15153f] mb-1">{b.h}</h2>}
              <p className="text-[15px] text-[#15153f]/70 leading-relaxed">{b.p}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
