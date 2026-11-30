// Banner de prazo de Natal. Aparece só até a data limite de retirada e some sozinho depois.
// Server Component (sem interação) — a data é avaliada no servidor a cada render/ISR.

const ANO = 2026
const LIMITE_RETIRADA = new Date(`${ANO}-12-20T23:59:59-03:00`) // Maringá: até 20/12
const SOME_APOS = new Date(`${ANO}-12-25T23:59:59-03:00`)        // tira o banner depois do Natal

export default function BannerNatal() {
  const agora = new Date()
  if (agora > SOME_APOS) return null

  return (
    <div className="bg-[#15153f] text-[#faf9f5] text-center text-[13px] sm:text-sm py-2 px-4 leading-snug">
      🎄 <strong>Natal:</strong> peça até <strong>20/12</strong> para <strong>retirar em Maringá</strong> a tempo.
      {' '}Para envio, calcule o prazo no carrinho — ele varia por região.
    </div>
  )
}
