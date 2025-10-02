export default async function handler(req,res){try{
if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
const { format='reel', headline, imageUrl, audioUrl='', paletteColor='#8A5BFF' } = req.body||{};
if(!headline||!imageUrl)return res.status(400).json({error:'headline and imageUrl required'});
const { loadTemplate, fillPlaceholders } = await import('../../lib/templates.js'); const { shotstackFetch } = await import('../../lib/shotstack.js');
const map={square:'square',reel:'reel',story:'story',wide:'wide'}; const name=map[format]||'reel'; const base=loadTemplate(name);
const editJson=fillPlaceholders(base,{headline:(headline||'').slice(0,60),imageUrl,paletteColor,audioUrl:audioUrl||''});
const data=await shotstackFetch('/edit/{env}/render',editJson); const id=data?.response?.id||data?.id||data?.data?.id||null; return res.status(200).json({id,response:data});
}catch(e){console.error(e);if(!res.headersSent)res.status(200).json({error:e?.message||'Unexpected error'});}}