export default async function handler(req,res){try{
if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
const { template='static', headline, caption, logoUrl, paletteColor='#8A5BFF', imageUrl } = req.body||{};
if(!headline)return res.status(400).json({error:'headline required'});
const { loadTemplate, fillPlaceholders } = await import('../../lib/templates.js'); const { shotstackFetch } = await import('../../lib/shotstack.js');
const base=loadTemplate(template); const editJson=fillPlaceholders(base,{headline:(headline||'').slice(0,60),caption:caption||'',logoUrl:logoUrl||'https://assets.shotstack.io/brand/shotstack-logo.png',paletteColor,imageUrl:imageUrl||''});
const data=await shotstackFetch('/edit/{env}/render',editJson); const id=data?.response?.id||data?.id||data?.data?.id||null; return res.status(200).json({id,response:data});
}catch(e){console.error(e);if(!res.headersSent)res.status(200).json({error:e?.message||'Unexpected error'});}}