import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import app from './dist/server/index.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_scenarios.sql','utf8'));
const DB={prepare(sql){
 const stmt=db.prepare(sql);
 let args=[];
 return {bind(...values){args=values;return this},first(){return stmt.get(...args)},run(){return stmt.run(...args)},all(){return {results:stmt.all(...args)}}};
}};
const call=(body,q='')=>app.fetch(new Request('https://example.org/api/scenarios'+q,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),{DB});
const input={incident:1,hour:17,demand:100,applied:true};
assert.equal((await call({...input,hour:33})).status,400);
const {key,plan}=await (await call(input)).json();
await call(input);
assert.equal((await (await call()).json()).length,1);
assert.equal((await (await call(null,'?id='+key)).json())[0].congestion,plan.after);
assert.ok(plan.base>plan.after);
console.log('Gallery checks passed');
db.exec(readFileSync('drizzle/0001_cities.sql','utf8'));
const hit=(path,user,body)=>app.fetch(new Request('https://example.org/api/'+path,{
 headers:{origin:'https://example.org','content-type':'application/json',...(user?{'oai-authenticated-user-id':user,'oai-authenticated-user-email':user+'@example.org'}:{})},
 ...(body?{method:'POST',body:JSON.stringify(body)}:{})
}),{DB,ADMIN_EMAIL:'owner@example.org'});
const cities=await (await hit('cities')).json();
assert.equal(cities.length,10);
assert.equal((await hit('admin')).status,403);
assert.equal((await hit('admin','guest')).status,403);
const promote={action:'role',uid:'guest',role:'editor'};
assert.equal((await hit('admin','owner',promote)).status,200);
assert.equal((await hit('admin','guest',promote)).status,403);
const extra={...cities[0],slug:'test',action:'save'};
assert.equal((await hit('admin','guest',extra)).status,200);
assert.equal((await hit('admin','guest',{...extra,action:'remove'})).status,403);
assert.equal((await hit('admin','owner',{...extra,action:'remove'})).status,200);
assert.equal((await (await call({...input,city:'hyderabad'})).json()).key,'hyderabad~'+key);
console.log('Admin and cities passed');
assert.equal((await hit('satellite?box=1,2,3,4&day=invalid')).status,400);
assert.equal((await hit('satellite?box=-200,2,3,4&day=2025-01-01')).status,400);
const original=globalThis.fetch;
globalThis.fetch=async url=>{
 assert.ok(url.startsWith('https://gibs.earthdata.nasa.gov/wms/'));
 return new Response('test',{headers:{'Content-Type':'image/jpeg'}});
};
assert.equal((await hit('satellite?box=1,2,3,4&day=2025-01-01&sensor=0')).status,200);
globalThis.fetch=original;
