export default async function handler(req,res){try{
if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
const { brandName, website, description, industry, goal, tone, platform, audience, palette } = req.body||{};
if(!brandName||!description)return res.status(400).json({error:'brandName and description are required'});
function fallback(){const words=(description||'').split(/\W+/).filter(Boolean);const uniq=Array.from(new Set(words.map(w=>w.toLowerCase()))).slice(0,10);const hash=(uniq.length?uniq:['brand','launch','promo','creative','media','social']).slice(0,8);return{headline:(brandName+': '+(description||'').slice(0,40)).slice(0,60),caption:`${brandName} — ${description}`.slice(0,140)+(website?`\nMore: ${website}`:''),hashtags:hash,script:`${brandName} presents: ${description}`.slice(0,300)}};
try{const OpenAI=(await import('openai')).default;const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY});const completion=await client.responses.create({model:'gpt-4o-mini',input:[{role:'system',content:'Return strict JSON only.'},{role:'user',content:`Brand: ${brandName}
Website: ${website||'n/a'}
Industry: ${industry||'general'}
Goal: ${goal||'awareness'}
Tone: ${tone||'friendly'}
Platform: ${platform||'Instagram Reel 9:16'}
Audience: ${audience||'general'}
Palette: ${palette||'#8A5BFF'}
Description: ${description}

Return strict JSON with keys: headline (<=60), caption (<=140), hashtags (array 6-10 lowercase, no #), script (60-80 word voiceover).`}],response_format:{type:'json_object'},temperature:0.7,max_output_tokens:700});let out;const raw=completion?.output_text||'';try{out=JSON.parse(raw)}catch{out=null}if(!out||typeof out!=='object')return res.status(200).json(fallback());const clean={headline:String(out.headline||'').slice(0,60),caption:String(out.caption||'').slice(0,200),hashtags:Array.isArray(out.hashtags)?out.hashtags.map(x=>String(x).replace(/#/g,'').toLowerCase()).slice(0,10):[],script:String(out.script||'').slice(0,600)};if(!clean.headline)return res.status(200).json(fallback());if(!clean.caption)clean.caption=fallback().caption;if(!clean.hashtags?.length)clean.hashtags=fallback().hashtags;return res.status(200).json(clean);}catch(e){console.error('compose error',e);return res.status(200).json(fallback());}
}catch(e){console.error(e);if(!res.headersSent)res.status(200).json({error:e?.message||'Unexpected error'});}}