'use strict';

// Only display cards are grouped. Quotes, favorites and source links stay on the SKU.
const styleGroups=new Map();
const styleOf=p=>p.styleKey;
const variantsOf=p=>styleGroups.get(styleOf(p));
const colorName=s=>/^[黑白红蓝绿灰棕粉紫黄橙]$/.test(s)?s+'色':s;
// Colour names from the individual Miu Miu ProductGroup records.
const wanderColors={F0002:'黑色',F0009:'白色',F0028:'粉色',F0007:'酒红色',F0011:'红色',
  F0236:'浅粉色',F0846:'黄铁矿色',F0118:'银色',F0164:'珍珠灰色',F0230:'紫藤色',
  F098L:'焦糖色',F0K57:'大豆绿'};

// Metal options from each COCO CRUSH product's variant list on chanel.cn.
// Different settings, widths and pairs versus single earrings remain distinct.
const crushFamilies=[
  ['J10570','J10571','J10817'], ['J11785','J11793','J11794'],
  ['J11786','J11871','J11872'], ['J13000','J13001'], ['J13162','J13213'],
  ['J13156','J13209'], ['J12149','J12618'], ['J12685','J12686','J12687'],
  ['J13219','J13220'], ['J13708','J13701','J13707'], ['J13721','J13722'],
  ['J12324','J12325'], ['J13651','J13650','J13644'], ['J11134','J11754','J13712']
];
const crushSpecs={
  J12306:'标准款，米色18K金',J13719:'米色18K金',J13717:'米色18K金',
  J13721:'奢华款，白18K金',J13722:'奢华款，黄18K金',J13185:'米色18K金',
  J12324:'精致款，米色18K金',J12325:'精致款，黄18K金',J13727:'米色18K金',
  J13651:'米色18K金，镶嵌钻石',J13650:'黄18K金，镶嵌钻石',
  J13644:'白18K金，镶嵌钻石',J13444:'白18K金，镶嵌钻石'
};
// Paired references checked against Piaget's collection descriptions. Repeated
// model names (Polo Date in particular) can span several sizes or movements.
const piagetPairs=[
  ['G0A32018','G0A32020'],['G0A37041','G0A37042'],['G0A40211','G0A40212'],
  ['G0A45401','G0A45403'],['G0A48125','G0A50126'],['G0A50241','G0A50242'],
  ['G0A51500','G0A51501'],['G34P3Q00','G34P4Q00'],['G36PP200','G36PP300']
];
const jacketColors={
  black:'黑色',white:'白色','off-white':'米白色','white-ivory':'象牙白',brown:'棕色',
  gray:'灰色',grey:'灰色',beige:'米色',pink:'粉色',green:'绿色',blue:'蓝色',khaki:'卡其色',
  orange:'橙色',burgundy:'酒红色',red:'红色',yellow:'黄色',silver:'银色',purple:'紫色',
  lilac:'淡紫色','navy-blue':'海军蓝','night-blue':'深夜蓝','olive-green':'橄榄绿',
  'camel-beige':'驼色','rose-pink':'玫瑰粉','powder-blue':'粉蓝色','dusty-blue':'灰蓝色'
};
function coatColor(url,sku){
  const slug=url.split('/').pop().split(sku)[0].toLowerCase().replace(/-$/,'');
  const [base,qualifier]=slug.split('-').reverse();
  const prefix=({light:'浅',dark:'深'})[qualifier]||'';
  return jacketColors[qualifier+'-'+base]|| (jacketColors[base]&&prefix+jacketColors[base]);
}
function styleAndColor(p){
  const {brand,type,sku,name}=p;
  const spec=(p.spec||'').trim();
  const url=p.prices.find(q=>q[0]==='cn')[2];
  const [first,material]=spec.split(' · ');
  if(brand==='bulgari'&&type==='包袋'&&material&&typeof bulgariStyles!=='undefined'&&bulgariStyles[sku]){
    // The rattan-trimmed pink edition also has a pink plain-leather sibling.
    if(sku==='294167-E'){p.spec=spec+'与藤编';return [null,first]}
    return [name+'-'+bulgariStyles[sku],first];
  }
  if(brand==='burberry'&&spec&&typeof burberryStyles!=='undefined')return [burberryStyles[sku],spec];
  if(brand==='hermes'&&/^H\d{6}[A-Za-z0-9]+$/.test(sku)&&spec){
    return [sku.slice(0,-2)+'-'+name,spec];
  }
  if(brand==='chanel'){
    if(type==='首饰'){
      p.spec=spec||crushSpecs[sku]||'';
      const family=crushFamilies.find(group=>group.includes(sku));
      return [family?.[0],p.spec.match(/(?:米色|黄|白)18K金/)?.[0]];
    }
    if(type==='腕表'){
      // H11770 has a rubber strap, unlike the ceramic bracelet on H10132/33.
      if(sku==='H11770')p.spec=spec+'，橡胶表带';
      const color=spec.match(/^(白色|黑色)精密陶瓷/)?.[1];
      if(color&&name.startsWith('J12'))return [name.toUpperCase()+p.spec.slice(2).replace('黄K金','黄18K金'),color,true];
    }else if(material&&sku.split('-').length===3){
      // CHANEL sometimes allocates another fabric code to the same finish.
      return [sku.split('-')[0]+'-'+material,colorName(first),true];
    }
  }
  if(brand==='prada'||brand==='miu'){
    const [model,fabric,code,...trim]=sku.split('_');
    if(/^F[A-Z0-9]{4}$/.test(code)){
      const color=((type==='鞋履'||type==='发夹'||model==='1BA426')&&spec)||(model==='5BC125'&&fabric==='AN88'&&wanderColors[code])||name.match(/^([\u4e00-\u9fa5]{1,6}色)\s/)?.[1]||({F0002:'黑色',F0009:'白色'})[code];
      return [[model,fabric,...trim].join('_'),color||'色号 '+code];
    }
  }
  if(brand==='dior'&&sku.includes('_')){
    const [model,code]=sku.split('_');
    const color=spec.match(/^(?:[\u4e00-\u9fa5]{0,4}?[黑白红黄蓝绿紫橙粉驼米灰棕褐金银]色)(?:和[\u4e00-\u9fa5]{0,4}?[黑白红黄蓝绿紫橙粉驼米灰棕褐金银]色)?/)?.[0];
    const enamel=spec.match(/[、和]([\u4e00-\u9fa5]{1,3}色)涂漆/)?.[1];
    if(enamel)return [model,enamel];
    return [model,color||'色号 '+code];
  }
  if(brand==='loewe'&&sku.includes('-')){
    const [model,code]=sku.split('-');
    return [model,'色号 '+code];
  }
  if(brand==='moncler')return [sku.slice(0,-3),coatColor(url,sku)||'色号 '+sku.slice(-3)];
  if(brand==='lv'){
    // Family + size is the primary choice. Never merge Trunk, Soft or chain
    // designs into the classic Speedy, or let a generic name match every bag.
    const family=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()
      .replace(/[,，].*$/,'').replace(/BANDOULIERE /,'').replace(/\s+/g,' ').trim();
    const sameSize=/^(?:NANO SPEEDY|SPEEDY(?: TRUNK| SOFT| P9)? (?:18|20|25|30|35|40|45|50)|NEVERFULL (?:BB|小号|中号|大号|MM|PM|GM)|ALMA (?:BB|PM|MM)|KEEPALL (?:25|35|45|50|55)|ONTHEGO (?:BB|小号|中号|大号|PM|MM|GM)|NEONOE (?:BB|MM)|CARRYALL (?:小号|中号|大号|PM|MM))(?: 手袋| 旅行袋| 旅行包)?$/;
    const namedBags=/^(?:(?:ALL IN|SIDE TRUNK|EXPRESS|LOW KEY HOBO|NEVERFULL INSIDE OUT) (?:小号|大号|中号|BB)|POCHETTE (?:HILLS|FELICIE|MIA|METIS)|(?:CARRYALL|ONTHEGO) EAST WEST|VERSO HOBO|NANO MADELEINE|MULTIPASS(?: MINI)?|RUSH|FLANEUR) (?:手袋|链条包|腰包|双肩包)$/;
    if(type==='包袋'&&(sameSize.test(family)||namedBags.test(family))){
      const variant=/^monogram$/i.test(first)?'经典老花':first||sku;
      return ['model-'+family,variant];
    }
    const path=url.split('/').at(-2);
    const color=first&&first.toLowerCase()!==material?.toLowerCase()?first:sku;

    if(type==='鞋履'&&/^[A-Z0-9]{8}$/.test(path.split('-').pop()))return [path+'-'+name,color];
    if(/-(nvprod\d+v|P?\d{6,})$/i.test(path))return [path+'-'+name,color];
  }
  if(brand==='piaget'){
    const pair=piagetPairs.find(refs=>refs.includes(sku));
    if(pair)return [pair[0],spec.match(/玫瑰金|白金|黄金/)?.[0],true];
  }
  if(brand==='cartier'){
    if(['L1002264','L1002265','L1002714','L1002810'].includes(sku))return [name+'-'+sku.slice(0,5)+(sku.startsWith('L10022')?'A':'B'),first];
    if(type==='包袋'&&material)return [name+'-'+material,first,true];
    if(type==='首饰'){
      // A plated and a non-plated white gold version are distinct finishes.
      if(['B4233000','B4231100'].includes(sku))return ['B-'+name+'-00',spec.replace('18K',''),true];
      const metal=spec.match(/^18K(玫瑰金|白金|黄金)$/)?.[1];
      if(metal)return [sku[0]+'-'+name+'-'+sku.slice(-2),metal,true];
    }
  }
  if(brand==='vca'&&type==='首饰'&&url.includes('---')){
    const design=url.split('---')[1].split('.html')[0];
    const finish=spec.split(' · ').slice(0,2).join('，').replace(/, /g,'，').replace(/18K /g,'18K');
    const stone=/玉髓|缟玛瑙|玛瑙|贝母|母贝|孔雀石|绿松石|青金石|虎眼石|珍珠|珐琅/.test(finish);
    const setting=stone?(finish.includes('钻石')?'彩石镶钻':'彩石'):finish.includes('钻石')?'钻石':'素金';
    if(stone||/^18K(玫瑰金|白金|黄金)(，钻石)?$/.test(finish)){
      return [design+'-'+setting,finish,true];
    }
  }
  return [];
}

// If only a descriptive match is possible, a repeated color makes it ambiguous.
const candidates=new Map();
for(const p of catalog){
  const [style,label,guard]=styleAndColor(p);
  const key=style?[p.brand,p.type,style].join(':'):p.id;
  p.color=label||p.sku;
  if(!candidates.has(key))candidates.set(key,{items:[],guard});
  candidates.get(key).items.push(p);
}
for(const [key,{items,guard}] of candidates){
  const colors=new Set(items.map(p=>p.color));
  const prices=items.map(p=>p.prices.find(q=>q[0]==='cn')[1]);
  // A shared description can hide a different diamond setting. Price alone
  // never establishes a match. A large discrepancy vetoes a text-only match.
  const ambiguous=guard&&/钻石/.test(key)&&Math.max(...prices)>1.5*Math.min(...prices);
  if(guard&&(colors.size!==items.length||ambiguous)){
    for(const p of items){p.styleKey=p.id;styleGroups.set(p.id,[p])}
  }else{
    // Some two-tone pieces have the same primary color. Keep them distinguishable.
    if(colors.size!==items.length){
      const repeated=items.map(p=>p.color);
      for(const p of items)if(repeated.indexOf(p.color)!==repeated.lastIndexOf(p.color))p.color+=' · '+(p.brand==='hermes'?p.sku.slice(-2):p.brand==='bulgari'?p.sku.split('-')[0]:p.sku.split(/[-_]/).pop());
    }
    for(const p of items)p.styleKey=key;
    styleGroups.set(key,items);
  }
}
function onePerStyle(items){
  const seen=new Set();
  return items.filter(p=>{
    if(seen.has(p.styleKey))return false;
    seen.add(p.styleKey);
    return true;
  });
}
