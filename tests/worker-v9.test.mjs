import assert from 'node:assert/strict';
import worker from '../optional-openai/worker.mjs';
const env={OPENAI_API_KEY:'mock',ENABLE_PAID:'yes',DAR_ACCESS_TOKEN:'T'.repeat(32)};
const run=(task,n)=>worker.fetch(new Request('https://example.invalid',{method:'POST',headers:{Authorization:'Bearer '+env.DAR_ACCESS_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({task,prompt:'test',images:Array(n).fill('data:image/png;base64,dGVzdA==')})}),env);
assert.equal((await run('sun9',1)).status,400);
const saved=globalThis.fetch;
try{
globalThis.fetch=async (url,options)=>{
 if(url.endsWith('/responses')){
  const b=JSON.parse(options.body);assert.equal(b.model,'gpt-6.3-astra');assert.equal(b.input[0].content[1].type,'input_image');
  return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({ref:'7453',family:'frame',main:'white',accent:'brick',screen:'wood',frameT:55,proj:180,summary:'test'})}]}]});
 }
 assert(url.endsWith('/images/edits'));assert.equal(options.body.getAll('image[]').length,5);
 assert.equal(options.body.get('model'),'gpt-image-2.5-sunburst');return Response.json({data:[{b64_json:'dGVzdA=='}]});
};
const r=await (await run('astra9',1)).json();assert.equal(r.recipe.proj,110);assert.equal(r.recipe.frameT,48);
assert.equal((await (await run('sun9',5)).json()).image,'dGVzdA==');
}finally{globalThis.fetch=saved}
console.log('V9 gateway mock checks passed. No external requests.');
