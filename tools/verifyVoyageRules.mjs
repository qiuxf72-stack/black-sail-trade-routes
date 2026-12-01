import assert from 'node:assert/strict';
import {createCaptainLedger,marketQuote,purchaseDockUpgrade} from '../game/src/crewCargoSystem.js';
import {listHarborContracts,signHarborContract,settleHarborContract} from '../game/src/contractBoard.js';
import {updateFleetTactics} from '../game/src/enemyAI.js';
import {Group} from '../game/vendor/three.module.min.js';

const state=createCaptainLedger();
for(let port=0;port<4;port++)assert.deepEqual(listHarborContracts(state,port).map(job=>job.kind),['freight','hunt','salvage']);
const [freight,hunt,salvage]=listHarborContracts(state,0),entity={},other={};
const sign=job=>signHarborContract(state,job,()=>entity,()=>{});
sign(freight);assert.equal(settleHarborContract(state,'freight',0),'');
assert.ok(settleHarborContract(state,'freight',freight.destination));assert.equal(state.gold,186+freight.reward);assert.equal(state.cargo[freight.item],3);
sign(freight);state.time=121;assert.match(settleHarborContract(state,'expire'),/expired/);
for(const job of [hunt,salvage]){sign(job);assert.equal(settleHarborContract(state,job.kind,other),'');assert.ok(settleHarborContract(state,job.kind,entity));assert.equal(settleHarborContract(state,job.kind,entity),'');}
assert.equal(state.completed,3);state.gold=5000;
for(let item=0;item<3;item++){for(let level=1;level<=3;level++){purchaseDockUpgrade(state,item);assert.equal(state.upgrades[item],level);if(item===0)assert.equal(state.capacity,40+level*12);}const balance=state.gold;purchaseDockUpgrade(state,item);assert.equal(state.gold,balance);}
for(let time=0;time<1440;time+=90){let scarce=0;for(let port=0;port<4;port++)for(let item=0;item<4;item++){const quote=marketQuote(port,item,time);scarce+=Number(quote.scarce);assert.ok(quote.buy>quote.sell);}assert.equal(scarce,1);}
// 同一HDG下比较船只每步的实际位移，而不是只验证减速计时器。
const player=new Group();player.position.x=100;
const actor=slow=>({alive:true,kind:'merchant',ship:new Group(),slow,panic:0,timer:5,heading:0});
const fast=actor(0),slow=actor(6);for(let second=1;second<=7;second++){const baseline=fast.ship.position.clone(),damaged=slow.ship.position.clone();updateFleetTactics([fast,slow],player,1,second,()=>{});const travel=(vessel,start)=>Math.hypot(vessel.ship.position.x-start.x,vessel.ship.position.z-start.z);assert.ok(Math.abs(travel(slow,damaged)/travel(fast,baseline)-(second<=6?.45:1))<1e-8);}
console.log('Passed: charters, delivery, expiry, unique rewards, refits, shortages and chain shot.');
