import type { Metadata, Viewport } from 'next'
import './globals.css'
import { CartProvider } from '@/lib/cart'
import WhatsAppButton from '@/components/WhatsAppButton'
import Analytics from '@/components/Analytics'

export const metadata: Metadata = {
  title: 'Ultra 3D Brasil — Loja de impressão 3D',
  description: 'Peças de decoração, colecionáveis e brindes personalizados em impressão 3D. Maringá/PR.',
}
export const viewport: Viewport = { themeColor: '#333389', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full bg-[#faf9f5] text-[#333389]">
        <Analytics />
        <CartProvider>{children}</CartProvider>
        <WhatsAppButton />
        <footer className="border-t border-[#E7DFCF] mt-8 py-7 px-4">
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#15153f]/60">
              <span>🔒 Site seguro</span><span className="text-[#15153f]/20">·</span>
              <span>Pix</span><span className="text-[#15153f]/20">·</span>
              <span>Boleto</span><span className="text-[#15153f]/20">·</span>
              <span>Cartão</span><span className="text-[#15153f]/20">·</span>
              <span>🏭 Ateliê em Maringá/PR</span>
            </div>
            <nav className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#8a8598]">
              <a href="/politicas/trocas" className="underline hover:text-[#333389]">Trocas e devoluções</a>
              <a href="/politicas/prazos" className="underline hover:text-[#333389]">Prazos e entrega</a>
              <a href="/politicas/privacidade" className="underline hover:text-[#333389]">Privacidade</a>
              <a href="https://instagram.com/ultra3d.brasil" className="underline hover:text-[#333389]">@ultra3d.brasil</a>
            </nav>
            <p className="text-[11px] text-[#8a8598]">
              Ultra 3D Brasil · Impressão 3D autoral · PCS Moreira Com. e Loc. de Equip. para Impressão LTDA · CNPJ 22.771.295/0001-32 · Maringá/PR
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
