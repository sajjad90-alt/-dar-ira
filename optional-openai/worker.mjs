// Optional personal gateway. Never commit secrets. Deploy only if you want paid API.
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Cache-Control':'no-store','Content-Type':'application/json'};
const reply=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers});
export default {async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply({error:'POST only'},405);
 if(!env.OPENAI_API_KEY||!env.DAR_ACCESS_TOKEN||env.DAR_ACCESS_TOKEN.length<32||env.ENABLE_PAID!=='yes')return reply({error:'Paid API disabled on server'},503);
 if(req.headers.get('Authorization')!=='Bearer '+env.DAR_ACCESS_TOKEN)return reply({error:'Unauthorized'},401);
 if(!req.headers.get('Content-Type')?.includes('application/json'))return reply({error:'JSON required'},415);
 let data;try{let raw=await req.text();if(raw.length>24000)return reply({error:'Request too large'},413);data=JSON.parse(raw);}catch{return reply({error:'Invalid JSON'},400);}
 if(!['facade','interior','modify'].includes(data?.task)||typeof data.prompt!=='string'||data.prompt.length>20000||!data.prompt.trim())return reply({error:'Invalid task or prompt'},400);
 const modify=data.task==='modify';let body=modify?{model:env.TEXT_MODEL||'gpt-5-mini',messages:[{role:'system',content:'Return one JSON object only following the geometry schema in the user prompt: plan or ops. Architectural preferences are advisory; no overlaps, invalid dimensions or executable code. Single floor only.'},{role:'user',content:data.prompt}],response_format:{type:'json_object'},max_completion_tokens:10000}:{model:env.IMAGE_MODEL||'gpt-image-1',prompt:data.prompt,n:1,size:'1024x1024',quality:'low',output_format:'png'};
 try{let upstream=await fetch('https://api.openai.com/v1/'+(modify?'chat/completions':'images/generations'),{method:'POST',headers:{'Authorization':'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});let j=await upstream.json();if(!upstream.ok)return reply({error:'OpenAI API '+upstream.status+': '+String(j.error?.message||'request failed').slice(0,400)},502);if(modify){let p=j.choices?.[0]?.message?.content;try{return reply({patch:JSON.parse(p)});}catch{return reply({error:'Invalid JSON from model'},502);}}let img=j.data?.[0]?.b64_json;return typeof img==='string'?reply({image:img}):reply({error:'No image returned'},502);}catch{return reply({error:'Unable to contact OpenAI'},502);}
}};
