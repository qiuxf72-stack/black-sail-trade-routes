import {ports} from './worldMap.js';
import {commodities} from './crewCargoSystem.js';
// 签署时锁定条款，不受下一轮行情影响。
export function listHarborContracts(state,port){
 const cycle=Math.floor(state.time/90),destination=(port+1+cycle%3)%4,harbor=ports[destination],item=(cycle+port)%4,quantity=4+(cycle+port)%3;
 const sector={x:harbor.x-20,z:harbor.z+25};
 return [
  {kind:'freight',name:harbor.name+'快运',detail:quantity+'箱'+commodities[item]+' · 120秒',reward:100+quantity*8,destination,item,quantity,point:harbor},
  {kind:'hunt',name:harbor.name+'外海讨伐',detail:'击沉标记的皇家护卫舰',reward:165,point:sector},
  {kind:'salvage',name:harbor.name+'沉船打捞',detail:'回收标记宝箱',reward:90,point:{x:sector.x+9,z:sector.z+8}}
 ];
}
export function signHarborContract(state,offer,createTarget,releaseTarget){
 if(state.contract?.target)releaseTarget(state.contract);
 const target=offer.kind==='freight'?null:createTarget(offer);
 state.contract={...offer,target,deadline:state.time+120};return '已签署：'+offer.name;
}
export function locateContractTarget(contract){return contract?.target?.ship?.position??contract?.target?.position??contract?.point;}
// 仅匹配本份委托的实体；清除后不能重复领奖。
export function settleHarborContract(state,kind,subject){
 const contract=state.contract;if(!contract)return '';
 if(contract.kind==='freight'&&state.time>contract.deadline){state.contract=null;return '快运逾期，货物留舱';}
 if(contract.kind!==kind)return '';
 if(kind==='freight'){if(subject!==contract.destination||state.cargo[contract.item]<contract.quantity)return '';state.cargo[contract.item]-=contract.quantity;}
 else if(subject!==contract.target)return '';
 state.contract=null;state.completed++;state.gold+=contract.reward;return contract.name+'完成　+'+contract.reward+' 金币';
}
