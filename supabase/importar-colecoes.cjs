// Uso único, explícito. Reexecução nunca altera preços nem reativa produtos.
const { createClient } = require('@supabase/supabase-js')
const { rows, categorias } = require('../lib/colecoes.json')
const url = 'https://feonykqatexoplqtpqla.supabase.co'

async function run() {
  if (process.env.IMPORTAR_COLECOES !== 'ultra-161') return
  if (process.env.VERCEL_ENV !== 'production' || (process.env.NEXT_PUBLIC_SUPABASE_URL || url) !== url)
    throw Error('Ambiente inválido')
  const db = createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}})
  async function check(query) {
    const {data,error} = await query
    if(error) throw Error(error.message)
    return data
  }
  const atuais = await check(db.from('produtos').select('id,nome,foto_url'))
  const cats = await check(db.from('categorias').select('id,nome'))
  const antigos = rows.filter(p=>p.de)
  const novos = rows.filter(p=>!p.de)
  if(antigos.length!==125 || novos.length!==36) throw Error('Contagem divergente')
  for(const p of rows) {
    const atual = atuais.find(x=>x.id===p.id)
    if ((p.de && !atual) || (atual && (atual.foto_url!==p.foto_url || ![p.de,p.nome].includes(atual.nome))) ||
        atuais.some(x=>x.id!==p.id && x.foto_url===p.foto_url)) throw Error('Verificar cadastro '+p.id)
  }
  for (const c of categorias) {
    if(cats.some(x=>x.nome===c.nome && x.id!==c.id)) throw Error('Verificar categoria '+c.nome)
  }
  await check(db.from('categorias').upsert(categorias,{onConflict:'id',ignoreDuplicates:true}))
  for(let i=0;i<antigos.length;i+=6){
    await Promise.all(antigos.slice(i,i+6).filter(p=>p.de!==p.nome).map(p=>
      check(db.from('produtos').update({nome:p.nome}).eq('id',p.id).eq('nome',p.de))))
  }
  await check(db.from('produtos').upsert(novos.map(({id,nome,categoria_id,foto_url},i)=>({
    id,nome,categoria_id,foto_url,ordem:200+i,preco:0,peso_g:0,comprimento_cm:0,altura_cm:0,largura_cm:0,ativo:true
  })),{onConflict:'id',ignoreDuplicates:true}))
  console.log('Coleções importadas.')
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
