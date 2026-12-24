/* Dar Iraq 2.4.0 • Prompts for the presentation sheet.
   The app draws the plan. Gemini only renders pictures from it: a straight overhead 3D plan
   and four interiors. Each prompt carries the room sizes and openings read from the plan,
   so the picture is asked to keep them. Pure text, no network. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const m=v=>(v/100).toFixed(2);
const EN={rec:'guest reception room (majlis)',hall:'family living room',kit:'kitchen',bed:'bedroom',bath:'bathroom',guest:'guest toilet',pass:'corridor / store',garage:'car port (open, paved)',front:'front yard (open, paved, small planting)',access:'entrance walkway (open)',court:'open garden / light court'};
const SLOTS=[['rec','استقبال'],['hall','صالة / هول'],['bed','غرفة نوم'],['kit','مطبخ']];
const FURNISH={rec:'L-shaped sofas along the walls, a central coffee table, a wall TV unit, curtains',hall:'a sofa set, a coffee table, a TV wall, a rug',bed:'a double bed with two bedside tables, a full-height wardrobe, a dressing table',kit:'L-shaped base and wall cabinets, a sink under the window, a cooker with hood, a fridge, a small breakfast table'};
const room=(p,k)=>p.rooms.find(r=>r.kind===k);
// Where each door and window of a room sits, as seen on the plan with the street at the top.
function openings(p,r){
 return (p.openings||[]).filter(o=>o.a===r.id||o.b===r.id).map(o=>{
  const side=o.axis==='h'?(o.at<r.y?'top (street-side)':'bottom (rear)'):(o.at<r.x?'left':'right');
  const from=o.axis==='h'?o.start-r.x:o.start-r.y;
  return (o.kind==='door'?'door':'window')+' '+m(o.size)+' m wide on the '+side+' wall, starting '+m(Math.max(0,from))+' m from the '+(o.axis==='h'?'left':'top')+' corner';
 });
}
function three(p){
 const c=p.config,list=p.rooms.filter(r=>EN[r.kind]&&r.w>=100&&r.h>=100).map(r=>'- '+EN[r.kind]+': '+m(r.w)+' x '+m(r.h)+' m').join('\n');
 return 'Use the attached image as the exact geometric base. It is a top view of a house floor plan on a plot of '+m(c.width)+' x '+m(c.length)+' m, street at the top.\n'+
 'Produce a photorealistic furnished 3D floor plan of the same house.\n'+
 'CAMERA: strict orthographic top view, straight overhead at 90 degrees. No tilt, no perspective, no rotation. The plan edges stay parallel to the image edges. Same framing and same aspect ratio as the attached image.\n'+
 'GEOMETRY: keep every wall, door, window, stair and room at exactly the same position, size and proportion as in the attached image. Do not add, remove, move, merge or resize any room or opening. Wall thickness stays as drawn.\n'+
 'ROOMS (width x depth):\n'+list+'\n'+
 'LOOK: walls cut at about 1.2 m with clean white tops, light marble floor in living spaces, ceramic tiles in the kitchen and bathrooms, warm wood doors, wardrobes and kitchen cabinets, beige and grey furniture, soft daylight shadows, plain light background. Furnish each room for its use and keep furniture inside its room and clear of the doors.\n'+
 'DO NOT WRITE ANYTHING: no text, no room names, no numbers, no dimensions, no legend, no logo, no watermark, no title.';
}
function interior(p,k){
 const r=room(p,k);if(!r)return '';
 const H=m((p.stair?.height||324)-20),o=openings(p,r);
 return 'Photorealistic interior design render of the '+EN[k]+' of a modern Iraqi house.\n'+
 'ROOM SIZE: exactly '+m(r.w)+' m wide x '+m(r.h)+' m deep, clear ceiling height '+H+' m. Keep these proportions; do not make the room look larger.\n'+
 'The attached floor plan shows the house from above with the street at the top; this room is the one measuring '+m(r.w)+' x '+m(r.h)+' m.\n'+
 (o.length?'OPENINGS as seen on the plan:\n'+o.map(t=>'- '+t).join('\n')+'\nKeep each door and window on its wall. Add no other openings.\n':'')+
 'FURNITURE: '+FURNISH[k]+'. Sized to fit this room with clear walking space.\n'+
 'STYLE: modern, warm neutral palette of beige, off-white and wood, marble or porcelain floor, gypsum ceiling with hidden lighting, daylight from the windows.\n'+
 'CAMERA: eye level 1.5 m, standing at the door, wide lens 24 mm, horizontal image, straight verticals.\n'+
 'No people, no text, no logo, no watermark.';
}
// One prompt for the four interiors, answered with four separate pictures in one reply.
function all(p){
 const H=m((p.stair?.height||324)-20),list=SLOTS.map(([k])=>[k,room(p,k)]).filter(([,r])=>r);
 if(!list.length)return '';
 return 'Attached is the floor plan of a modern Iraqi house seen from above, street at the top.\n'+
 'Generate '+list.length+' SEPARATE photorealistic interior design images in this one reply, one image per room, in the order listed. Do not merge them into a collage or grid. Do not stop after the first image.\n'+
 'The same rules apply to every image: clear ceiling height '+H+' m; keep the room proportions exactly as given and do not make any room look larger; keep each door and window on its wall and add no other openings; modern style, warm neutral palette of beige, off-white and wood, marble or porcelain floor, gypsum ceiling with hidden lighting, daylight from the windows; camera at eye level 1.5 m standing at the door, wide lens 24 mm, horizontal 4:3 image, straight verticals; no people, no text, no logo, no watermark.\n'+
 list.map(([k,r],i)=>'\nIMAGE '+(i+1)+' - '+EN[k].toUpperCase()+'\nRoom size: exactly '+m(r.w)+' m wide x '+m(r.h)+' m deep.\n'+(openings(p,r).length?'Openings as seen on the plan:\n'+openings(p,r).map(t=>'- '+t).join('\n')+'\n':'')+'Furniture: '+FURNISH[k]+'.').join('\n');
}
// The plan drawing for the sheet only: room names stay, every dimension, caption and note goes,
// and the frame is cut to the plot itself.
function bare(svg,p){
 const W=p.config.width,L=p.config.length;
 return svg.replace(/<text\b[^>]*direction="ltr"[^>]*>[^<]*<\/text>/g,'')
  .replace(/<text\b[^>]*>[^<]*(?:دار العراق|الجدران الخارجية|الشارع)[^<]*<\/text>/g,'')
  .replace(/<path\b[^>]*marker-(?:start|end)[^>]*\/>/g,'')
  .replace(/(<text\b[^>]*>[^<]*?)\s*\d+(?:\.\d+)?\s*[×x]\s*\d+(?:\.\d+)?\s*(<\/text>)/g,'$1$2')
  .replace(/viewBox="[^"]*"/,'viewBox="0 0 '+W+' '+L+'"');
}
function prompts(p){const out={three:three(p)};for(const [k] of SLOTS)out[k]=interior(p,k);out.all=all(p);return out}
const api={prompts,three,interior,all,bare,openings,SLOTS,room};
if(node)module.exports=api;else root.Sheet240=api;
})(globalThis);
