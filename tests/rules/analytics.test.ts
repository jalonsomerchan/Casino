import assert from "node:assert/strict"
import { test } from "vitest"
import {createAnalytics} from "../../src/analytics.ts"
test("anonymous analytics allowlist, page deduplication and privacy transport",()=>{
  const requests: RequestInit[]=[]
  const track=createAnalytics({enabled:()=>true,request:async (_url, init)=>{requests.push(init);return new Response(null,{status:204})}})
  track("page_view");track("page_view")
  track("game_start",{variant:"blackjack",mode:"normal",score:200,level:3})
  track("game_end",{variant:"not-allowed",mode:"normal"})
  track("game_end",{variant:"blackjack",mode:"normal",score:23,outcome:"win"})
  assert.equal(requests.length,3)
  for(const request of requests){
    assert.equal(request.credentials,"omit");assert.equal(request.referrerPolicy,"no-referrer");assert.equal(request.cache,"no-store")
    const body=JSON.parse(String(request.body));assert.equal(body.game_slug,"casino");assert.equal(body.cookie,undefined);assert.equal(body.sessionId,undefined)
    assert.equal(body.score,undefined);assert.equal(body.level,undefined);assert.equal(body.outcome,undefined)
  }
})
test("disabled analytics and failures never stop play",()=>{
  const track=createAnalytics({enabled:()=>false,request:async()=>{throw Error("unexpected")}})
  assert.doesNotThrow(()=>track("page_view"))
  const offline=createAnalytics({enabled:()=>true,request:async()=>{throw Error("offline")}})
  assert.doesNotThrow(()=>offline("page_view"))
})
