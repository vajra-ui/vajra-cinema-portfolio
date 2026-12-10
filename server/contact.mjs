export async function contact(request,db){
 const reply=(status,body)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
 if(request.method!=='POST')return reply(405,{error:'Please submit the contact form.'});
 const origin=request.headers.get('origin');
 if(origin && origin!==new URL(request.url).origin)return reply(403,{error:'Open the form on this site.'});
 if(!request.headers.get('content-type')?.includes('application/json'))return reply(415,{error:'Expected a JSON message.'});
 if(Number(request.headers.get('content-length'))>10000)return reply(413,{error:'Message too long.'});
 let data;try{const body=await request.text();if(body.length>10000)return reply(413,{error:'Message too long.'});data=JSON.parse(body)}catch{return reply(400,{error:'Check the form and try again.'})}
 const {name,email,message,id}=data||{};
 if(typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id)||typeof name!=='string'||!name.trim()||name.length>100||typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email)||typeof message!=='string'||message.trim().length<10||message.length>3000)return reply(422,{error:'Enter your name, a valid email and a message of 10–3000 characters.'});
 try{await db.prepare('INSERT INTO messages (id,name,email,message,created_at) VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,name.trim(),email.trim(),message.trim(),Date.now()).run();return reply(201,{ok:true})}catch{return reply(503,{error:'The inbox is unavailable. Try again or email Vajra directly.'})}
}
