import {deliverContact} from "../src/lib/contact.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {POST} from "../src/app/api/contact/route.ts";

const fields = {name:"Test Agent",email:"agent@example.com",phone:"(760) 555-0100",message:"Contact form check"};
function submit(changes={}) {
  return POST(new Request("http://localhost/api/contact", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({...fields,...changes})
  }));
}

test("Contact form only reports confirmed acceptance", async (t)=>{
  const mock = t.mock.method(globalThis,"fetch",async()=>Response.json({success:"true",message:"Successfully submitted"}));
  for(const invalid of [{name:" "},{phone:"123"},{email:"x@x.co\nBcc:bad"},{message:" "},{website:"spam"},{message:"a".repeat(40000)}]){
    assert.equal((await submit(invalid)).status,400);
  }
  assert.equal(mock.mock.callCount(),0);
  const validated = await (await submit({_cc:"extra@example.com"})).json();
  assert.deepEqual(validated, {fields});
  assert.equal(await deliverContact(validated.fields),true);
  const [url,options]=mock.mock.calls[0].arguments;
  assert.equal(url,"https://formsubmit.co/ajax/framethevision1@gmail.com");
  const payload=JSON.parse(options.body);
  for (const [key,value] of Object.entries(fields)) assert.equal(payload[key],value);
  assert.equal(payload._cc,undefined);
  for(const failure of [
    async()=>Response.json({success:true,message:"Activate your form"}),
    async()=>Response.json({success:"false"}),
    async()=>Response.json({success:true},{status:500}),
    async()=>new Response("Bad gateway"),
    async()=>{throw new Error("Network unavailable")}
  ]){
    mock.mock.mockImplementation(failure);
    assert.equal(await deliverContact(fields),false);
  }
});
