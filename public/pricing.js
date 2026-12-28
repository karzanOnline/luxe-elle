'use strict';

// 金额为当地货币，起点含本数。GLOBAL TAX FREE 按用户提供的韩国退税表。
const krBands = [
  [15000,30000,50000,75000,100000,125000,150000,175000,200000,225000,
    250000,275000,300000,325000,350000,375000,400000,425000,450000,475000],
  [1,2,3,5,7,8,9,10,12,13,15,17,19,21,23,25,27,28,30,32],
  [35,37,41,45,50,53,57,60,65,68],
  [75,80,90,95,105,110,115,127,135,140,150,155,160,170,177,185,190,200,210,215,
    225,230,235,240,250,260,270,280,285,290,300,310,315,320,333,340,350,360,
    370,380,390,400,410,420,430,440,450,460,470,480]
];
function koreanRefund(price) {
  if (price < 15000) return 0;
  if (price < 500000) return krBands[1][krBands[0].filter(n=>n<=price).length-1]*1000;
  if (price < 1000000) return krBands[2][Math.floor((price-500000)/50000)]*1000;
  if (price < 6000000) return krBands[3][Math.floor((price-1000000)/100000)]*1000;
  return Math.floor(price*9/110000)*1000;
}

// 泰国税务局 VAT Refund Table，按单件购物额估算。
const thaiBands = [
  [2000,500,[80,100,120,150,180,220]],
  [5000,1000,[250,300,350,400,450,500,550,600,650,700,750,800,850,900,950]],
  [20000,2000,[1060,1170,1280,1390,1500,1610,1720,1830,1940,2050,2160,2270,2380,2490,2600,2710,2820,2940,3060,3180]],
  [60000,3000,[3370,3560,3750,3940,4130,4320,4510,4700,4890,5080,5270,5460]],
  [96000,4000,[5720,5980,6240,6500,6760,7020,7280,7540,7800,8060,8320,8580,8840,9100,9360,9620,9860,10100,10340,10580,10820,11060,11300,11540,11780,12000]]
];
function thaiRefund(price) {
  if(price>=200000) return price*.061;
  for(const [start,step,values] of thaiBands) {
    const index=Math.floor((price-start)/step);
    if(index>=0 && index<values.length) return values[index];
  }
  return 0;
}

// Orden HAC/748/2018, 21% IVA. Inclusive upper limits, not marginal bands.
const esAmounts=[13,16.5,19.5,22,25,28.5,31.5,34.5,38,41,44,48,51,53.5,56.5,60,
  65.5,69,73,75.5,78.5,82.5,85.5,89.5,92,95.5,99,102,105.5,109.5,113.5,116,119.5,122,126,128.5];
const esRates=[[1500,13.70],[2000,14.05],[3000,14.50],[4000,14.90],[5000,15.30],[Infinity,15.70]];
const cents=n=>Math.round((n+Number.EPSILON)*100)/100;
function spainRefund(amount){
  if(amount<=100)return cents(amount*.105);
  if(amount<=1000)return esAmounts[Math.ceil((amount-100)/25)-1];
  return Math.round(amount*esRates.find(([to])=>amount<=to)[1])/100;
}
// Single eligible receipt, local gross price. Only Spain is a statutory minimum
// schedule. FR is an operator's share of embedded VAT. IT is a published guide.
// Intervals are NOT spending tiers. Use the low endpoint and expose uncertainty.
const europeMin={fr:100.01,it:70.01,fi:40.01,dk:300.01,ch:300,no:315.01,is:12001,es:0,gb:Infinity};
const frBands=[[500,70],[1000,75],[5000,80],[10000,85],[Infinity,90]];
const itBands=[[1699.99,11.6,13.2],[3000,13.2,14.1],[5000,14,14],[8000,15,15],[Infinity,15.5,15.5]];
// Supplied single-receipt schedules, in gross local currency. A cutover
// belongs to the new band. The initial threshold is strictly greater than.
const nordicBands={
  dk:[[0,13.5],[3000,13.75],[8000,14],[15000,15],[30000,16.5],[60000,18],[75000,19]],
  fi:[[0,13],[1200,15],[5000,17]],
  no:[[0,11.6],[500,11.65],[1000,12],[3000,12.5],[5000,13.5],[8000,14],[15000,14.75],
    [30000,16],[60000,17.75],[75000,18],[120000,19]],
  is:[[0,14.5]]
};
const refundRanges={ch:[4.5,5.4]};
const europeVat={es:21,fr:20,it:22,dk:25,fi:25.5,ch:8.1,no:25,is:24};
function europeRefund(region,amount){
  if(region==='gb')return [0,'英国本土不退税'];
  if(amount<europeMin[region])return [0,'未达退税门槛'];
  if(nordicBands[region]){
    const [,pct]=nordicBands[region].findLast(([from])=>amount>=from);
    return [Math.round(amount*pct)/100,'分档估 '+pct+'%'];
  }
  if(region==='es'){
    const net=spainRefund(amount);
    return [net,'西班牙分档'+(amount>1000?' '+esRates.find(([to])=>amount<=to)[1]+'%':'')];
  }
  if(region==='fr'){
    const share=frBands.find(([max])=>amount<=max)[1];
    return [cents(amount*share/600),'退增值税的 '+share+'%'];
  }
  const range=region==='it'?itBands.find(([max])=>amount<=max).slice(1):
    refundRanges[region];
  if(!range)return [0,'不计退税'];
  const [low,high]=range;
  return [cents(amount*low/100),(region==='it'?'分档估 ':'按 ')+low+'%'+(region==='it'?'':' 估'),cents(amount*high/100)];
}
const vat={au:[10,300],jp:[10,5500]};
function rebateFor(item,shop,amount,at=new Date().toISOString().slice(0,10)) {
  const records=rebateHistory.filter(v=>v.date<=at).sort((a,b)=>b.date.localeCompare(a.date));
  for(const row of records) {
    const points=row.rates[`${item.brand}:${item.type}`]?.[shop];
    if(!Number.isFinite(points)||points<0||points>=100) continue;
    const extra=points>0 && amount>=row.extraFromUSD ? row.extraPoints||0 : 0;
    return {date:row.date,source:row.source,points:points+extra,carried:row.date.slice(0,7)!==at.slice(0,7)};
  }
  return null;
}
function discount(item,region,shop,amount,enabled) {
  if(shop==='sanya')return [0,'离岛免税价'];
  if(shop) {
    const b=rebateFor(item,shop,amount);
    if(!b) return [0,'未核实适用返点'];
    if(!enabled) return [0,'未计返点'];
    return [amount*b.points/100,`返点 ${b.points}% · ${b.carried?'沿用 ':''}${b.date}`];
  }
  if(region==='cn') return [0,'内地参考价'];
  if(!enabled) return [0,'未计退税'];
  if(region==='kr') return [koreanRefund(amount),'按韩国退税表'];
  if(region==='th') return [thaiRefund(amount),'按泰国退税表'];
  if(Object.hasOwn(europeMin,region))return europeRefund(region,amount,item.type);
  if(!vat[region]) return [0,'不计退税'];
  const [tax,min]=vat[region];
  if(amount<min) return [0,'未达退税门槛'];
  return [amount*tax/(100+tax),`税率 ${tax}% · 费前`];
}
function compare(item,rates,channel='all',enabled=true,overrides={},destination='') {
  const valid=[],missing=[];
  for(const [region,price,url,shop,listPrice] of item.prices) {
    if(region!=='cn' && ((channel==='duty'&&!shop)||(channel==='retail'&&shop))) continue;
    const currency=shop?shops[shop][1]:markets[region][1];
    const rate=currency==='CNY'?100:Number(rates?.[currency]?.raw);
    let [refund,rule,high]=shop&&listPrice>price?[0,'促销未叠加返点']:discount(item,region,shop,price,enabled);
    const entered=overrides[region];
    if(!shop&&enabled&&europeVat[region]&&Number.isFinite(entered)&&entered>=0&&entered<=cents(price*europeVat[region]/(100+europeVat[region]))){
      refund=high=entered;rule='按退税单';
    }
    const row={high:high??refund,region,currency,price,listPrice,shop,url,rate,refund,rule,cny:(price-refund)*rate/100};
    if(!Number.isFinite(rate)||rate<=0) missing.push(row);
    else valid.push(row);
  }
  const mainland=valid.find(r=>r.region==='cn');
  const cheapest=new Map();
  for(const row of valid.filter(r=>r.region!=='cn').sort((a,b)=>a.cny-b.cny)) {
    if(!cheapest.has(row.region)) cheapest.set(row.region,row);
  }
  const others=Array.from(cheapest.values()).slice(0,5);
  const best=others.length&&others[0].cny<mainland.cny?others[0]:mainland;
  const uncertain=valid.some(r=>r.region!==best.region&&r.high>r.refund&&(r.price-r.high)*r.rate/100<best.cny);
  return {mainland,others,best,local:cheapest.get(destination),missing,uncertain,count:cheapest.size,save:mainland.cny-best.cny};
}
