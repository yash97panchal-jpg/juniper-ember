import {handleApi} from '../lib/domain.js';
import {getStore} from '../lib/store.js';
export default async function handler(req,res){
 let store=getStore();
 if(!store)return res.status(503).json({error:'Database connection is not configured for this Vercel deployment.'});
 let origin='https://'+(process.env.VERCEL_PROJECT_PRODUCTION_URL||req.headers.host);
 let url=new URL(req.url,origin); url.pathname='/api/availability';
 // Vercel may supply the original path in the URL; routing is restricted to known API endpoints.
 if(url.pathname==='/api/handler'){return res.status(404).json({error:'Use an API endpoint'})}
 let headers=new Headers(req.headers);
 headers.set('X-Local-Client',req.headers['x-forwarded-for']?.split(',')[0]?.trim()||'local');
 let body=['GET','HEAD'].includes(req.method)?undefined:(typeof req.body==='string'?req.body:JSON.stringify(req.body||{}));
 let response=await handleApi(new Request(url,{method:req.method,headers,body}),store);
 for (const [k,v] of response.headers)res.setHeader(k,v);
 res.status(response.status).send(await response.text());
}
