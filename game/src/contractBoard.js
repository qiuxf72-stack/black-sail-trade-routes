import {ports} from './worldMap.js';
import {commodities} from './crewCargoSystem.js';
export function listHarborContracts(state,port){
 const cycle=Math.floor(state.time/90),destination=(port+1+cycle%3)%4,harbor=ports[destination],item=(cycle+port)%4,quantity=4+(cycle+port)%3;
 const sector={x:harbor.x-20,z:harbor.z+25};
 return [
  {kind:'freight',name:'Express Cargo',detail:quantity+' '+commodities[item]+' to '+harbor.name+' · 120s',reward:100+quantity*8,destination,item,quantity,point:harbor},
  {kind:'hunt',name:'Pirate Bounty',detail:'Sink the marked Royal Frigate',reward:165,point:sector},
  {kind:'salvage',name:'Wreck Salvage',detail:'Recover the marked chest',reward:90,point:{x:sector.x+9,z:sector.z+8}}
 ];
}
export function signHarborContract(state,offer,createTarget,releaseTarget){
 if(state.contract?.target)releaseTarget(state.contract);
 const target=offer.kind==='freight'?null:createTarget(offer);
 state.contract={...offer,target,deadline:state.time+120};return 'Signed: '+offer.name;
}
export function locateContractTarget(contract){return contract?.target?.ship?.position??contract?.target?.position??contract?.point;}
export function settleHarborContract(state,kind,subject){
 const contract=state.contract;if(!contract)return '';
 if(contract.kind==='freight'&&state.time>contract.deadline){state.contract=null;return 'Charter expired. Cargo stays aboard.';}
 if(contract.kind!==kind)return '';
 if(kind==='freight'){if(subject!==contract.destination||state.cargo[contract.item]<contract.quantity)return '';state.cargo[contract.item]-=contract.quantity;}
 else if(subject!==contract.target)return '';
 state.contract=null;state.completed++;state.gold+=contract.reward;return contract.name+' complete: +'+contract.reward+' Gold';
}
