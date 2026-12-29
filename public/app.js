'use strict';
const $ = selector=>document.querySelector(selector);
const byId=new Map(catalog.map(p=>[p.id,p]));
const read=(k,def=[])=>{
  try {const value=JSON.parse(localStorage.getItem('luxelle.'+k));return Array.isArray(value)?value:def} catch{return def}
};
function write(k,v) {
  try {localStorage.setItem('luxelle.'+k,JSON.stringify(v))}
  catch {toast('暂时只能记住本次访问')}
}
const saved=new Set(read('saved').filter(k=>byId.has(k)));
let visits=read('visits').filter(k=>byId.has(k)), searches=read('queries').filter(t=>typeof t==='string');
const year=$('#year'),query=$('#query'),brand=$('#brand'),results=$('#results'),dialog=$('#detail'),guide=$('#guide');
let category='',bagType='',term='',mine=false,limit=12,active=null,channel='all',includeTax=true;
const where=$('#where');
let destination='',collection='',rankData=[],rankRates,rankRegion,rankRevision=0,receiptRevision=0;
let forex=null,loading=false,timer,refreshTimer,refreshPending=false;
const html=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=i=>`<svg class="icon" aria-hidden="true"><use href="#i-${i}"/></svg>`;
const link=(url,title)=>`<a href="${html(url)}" target="_blank" rel="noopener noreferrer">${html(title)}${icon('link')}</a>`;
const money=(p,c='CNY')=>currencies[c][1]+p.toLocaleString('zh-CN',{maximumFractionDigits:c==='CNY'?0:2});
const flag=region=>`<img class="flag" src="assets/flags/${region==='sy'?'cn':region}.png" alt="">`;
const norm=v=>String(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\u3400-\u9fff]/g,'');
const clean=s=>norm(s).replace(/crsuh/g,'crush').replace(/手鍊|手串/g,'手链').replace(/手表/g,'腕表').replace(/包包|手袋/g,'包').replace(/四叶草/g,'四叶幸运').replace(/5花/g,'五花').replace(/貝母/g,'贝母').replace(/迷你/g,'mini');
const prioritized=['vca','dior','premiere','speedy','miu-5BC125AN88F0002VOOY','love','cf','carnelian','prada-1BH204R064F0002VV9L','panthere','moncler-M10931A00008597Z8999','loewe-A510P88X601100','pearl','pendant'];
const priority=new Map(prioritized.map((key,n)=>[key,n]));
// Form and size can overlap, as in the brands' handbag navigation.
const bagTypes=[
  ['手提包',/手提|手挽|手拎|手柄包|top[- ]handle|speedy|lady dior|戴妃|picotin|puzzle|提篮|alma\b|arcadie|galleria/i],
  ['肩背包',/肩背|单肩|腋下|肩包|shoulder|hobo|流浪包|新月包|wander|法棍|flamenco|baguette|chanel 25/i],
  ['斜挎包',/斜挎|斜背|跨身|邮差|信使|cross[- ]?body|messenger|saddle|马鞍包|相机包|camera bag|evelyne/i],
  ['托特包',/托特|购物|购物袋|tote|neverfull|shopping bag|shopper|菜篮包/i],
  ['口盖包',/口盖|翻盖|flap|经典11\.12|boy chanel|2\.55/i],
  ['双肩包',/双肩|双背|背囊|背包|backpack|rucksack/i],
  ['水桶包',/水桶|抽绳包|bucket|néonoé|noé\b|neo-noe/i],
  ['手拿包',/手拿|手抓|手包|手持|手腕包|晚宴|clutch|pochette|wristlet|pouch/i],
  ['迷你包',/迷你|超迷你|微型|袖珍|nano|mini|micro/i],
  ['旅行包',/旅行|行李袋|健身|运动包|keepall|duff[el]+|travel bag|holdall|weekend/i],
  ['腰包',/腰包|belt[- ]bag|bum[- ]?bag/i],
  ['护照包',/护照|passport|passeport/i],
  ['公文包',/公文|文件包|电脑包|briefcase|document bag/i]
];
const shoeTypes=[
  ['乐福鞋',/乐福|便士鞋|loafer/i],
  ['芭蕾鞋',/芭蕾|ballerina|ballet/i],
  ['运动鞋',/运动鞋|跑鞋|球鞋|sneaker|trainer|跑步鞋/i],
  ['靴子',/靴|boot/i],
  ['凉鞋和拖鞋',/凉鞋|凉拖|便拖|拖鞋|拖履|穆勒|sandal|mule/i],
  ['高跟鞋',/高跟鞋|高跟单鞋|pumps|high heel/i]
];
function shoeTags(p){
  if(p.type!=='鞋履')return [];
  const names=shoeTypes.filter(([,test])=>test.test(p.name+' '+p.prices[0][2])).map(([title])=>title);
  return names.length?names:['其他鞋履'];
}
function bagTags(p){
  if(p.type!=='包袋')return [];
  const source=p.name+' '+p.prices[0][2].split('/').slice(-2).join(' ').replaceAll('-',' ');
  const names=bagTypes.filter(([,matcher])=>matcher.test(source)).map(([name])=>name);
  return names.length?names:['其他包袋'];
}
const localPictures={
  'dior':'dior-m19n',
  'miu-5BC125AN88F0002VOOY':'wander','prada-1BH204R064F0002VV9L':'reedition',
  'moncler-M10931A00008597Z8999':'reflexelle','loewe-A510P88X601100':'puzzle'
};
for(const p of catalog){
  p.bagTags=bagTags(p);
  p.subtypes=p.type==='鞋履'?shoeTags(p):p.bagTags;
  p.menu=classify(p);
  p.archived=p.brand==='chanel'&&['AS2908-B24799-U9397','AS3618-B09750-U8389'].includes(p.sku);
  const [label,cn,alias]=houses[p.brand];
  p.tokens=[label,cn,...alias.split(' '),p.brand].map(clean);
  const extra=[
    ...p.subtypes,...p.menu.series,...p.menu.tags,
    p.archived?'杜马 杜玛 Duma双肩包 Duma背包 backpack':'',
    p.subtypes.includes('乐福鞋')?'乐福 勒福鞋 洛福鞋 loafer loafers':'',
    p.type==='发夹'?'头夹 边夹 hairclip':'',
    /picotin/i.test(p.name)?'菜篮子 菜篮':'',
    p.type==='成衣'?'服装 衣服':'',
    /wander/i.test(p.name)?'软羊革 Matelassé 新月包':'',
    ...p.prices.filter(q=>q[3]).map(q=>q[3]==='sanya'?'中国三亚 三亚免税店 中免海南免税店 离岛免税 cdf':'韩国免税店 '+shops[q[3]][0]),
    p.type==='鞋履'?'鞋子 女鞋 shoes':'',p.type==='发夹'?'发饰 头饰 hair clip':'',p.year?p.year+'年':'',
    p.type==='包袋'?'手袋 包包 bag':'',p.type==='首饰'?'珠宝 饰品':'',p.bagTags.includes('护照包')?'护照包 护照套 护照夹 护照本 passport cover holder case':'',
    /Alhambra/i.test(p.name)?'四叶草 四叶幸运':'',
    /5枚/.test(p.name)?'五花':'',/白色珍珠母贝/.test(p.spec)?'白贝母':'',
    /缟玛瑙/.test(p.spec)?'黑玛瑙 黑色':'',p.type==='羽绒服'?'羽绒衣 羽绒外套':'',
    /孔雀石/.test(p.spec)?'绿色 孔雀绿':'',/珍珠母贝/.test(p.spec)?'贝母':'',
    /青金石/.test(p.spec)?'蓝色':'',/红玉髓/.test(p.spec)?'红色':'',
    /Juste un Clou/i.test(p.name)?'钉子':'',/Trinity/i.test(p.name)?'三环 三色金':'',
    /Puzzle/i.test(p.name)?'拼图包':'',/Flamenco/i.test(p.name)?'福袋包':'',
    /Wander/i.test(p.name)?'弯月包 腋下包':'',/Re-Edition 2005/i.test(p.name)?'麻将包':'',
    /COCO CRUSH/i.test(p.name)?'菱格纹':'',/NEVERFULL/i.test(p.name)?'购物袋 托特包':'',
    /F0002/.test(p.sku)?'黑色':'',/F0009/.test(p.sku)?'白色':''
  ];
  p.text=clean([p.sku,p.name,p.zh,p.spec,p.type,p.aliases,p.color,...extra].join(' '));
  p.code=norm(p.sku);
}
const previewFor=p=>previewSources[p.brand+'-'+codeKey(p.sku)];
const order=[...catalog].sort((a,b)=>(priority.get(a.id)??99)-(priority.get(b.id)??99)||Number(Boolean(b.prices[1]))-Number(Boolean(a.prices[1]))||
  Number(Boolean(previewFor(b)))-Number(Boolean(previewFor(a)))||b.prices.length-a.prices.length);
const dutySearch=text=>/免税|新罗|三亚|中免|cdf/i.test(text);
function choices(p,dutyOnly=false){
  const variants=variantsOf(p).filter(v=>!selectedYear||String(v.year)===selectedYear);
  return dutyOnly?variants.filter(v=>v.prices.some(q=>q[3])):variants;
}
// Filter on the complete SKU first. Only choose among colors that matched the query.
function cardsFor(items){
  const matches=new Set(items);
  const selected=new Map();
  for(const id of visits){
    const p=byId.get(id);
    if(matches.has(p)&&!selected.has(p.styleKey))selected.set(p.styleKey,p);
  }
  return onePerStyle(items).map(p=>selected.get(p.styleKey)||p);
}
function matchesFor(text,items){
  const words=text.trim().split(/\s+/).map(clean).filter(Boolean);
  if(!words.length)return items;
  const matches=items.filter(p=>words.every(word=>{
    // A separate size token belongs to the model, never to its SKU or release year.
    if(words.length>1&&/^[0-9]{1,3}$/.test(word)){
      const numbers=(p.name+' '+p.zh+' '+(p.aliases||'')).normalize('NFKC').match(/[0-9]+/g)||[];
      return numbers.includes(word);
    }
    if(p.text.includes(word)||p.tokens.some(key=>key===word||key.startsWith(word)))return true;
    // 支持 “香奈儿CF黑金” 这类品牌和昵称连写的查询。
    const token=p.tokens.filter(k=>word.startsWith(k)).sort((a,b)=>b.length-a.length)[0];
    const rest=token?word.slice(token.length):word;
    if(!rest||p.text.includes(rest)) return true;
    const parts=rest.split(/(乐福鞋|双肩包|双肩背包|背包|鞋子|鞋履|发夹|黑金|白贝母|红玉髓|[黑红粉白黄蓝紫绿橙灰棕]色|护照包|护照套|护照夹|手链|腕表|包袋|项链|耳环|戒指|手镯|围巾|五花|迷你|羽绒服|mini|[a-z0-9]+)/).filter(Boolean);
    return parts.length>1&&parts.every(k=>p.text.includes(k));
  })).sort((a,b)=>Number(b.code===norm(text))-Number(a.code===norm(text)));
  return matches;
}
function find(text,items=order){return cardsFor(matchesFor(text,items))}
function toast(t){
  const node=$('#toast');node.textContent=t;node.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>node.hidden=true,1800);
}
function picture(p,compact=false){
  let image=p.image;
  // Fashion catalogue originals may be PSD files despite a .jpg suffix.
  if(p.brand==='chanel'&&image)image=image.replace('www.chanel.com/images/','www.chanel.cn/images/').replace('/b_rgb:F7F7F7,e_brightness:-3/','/f_jpg,w_440/');
  if(p.brand==='dior'&&image){
    image=image.replace('.christiandior.cn/','.christiandior.com/');
    if(image.endsWith('&scale=1'))image=image.split('?')[0]+'?wid=450&hei=500&qlt=83';
  }
  if(p.brand==='buccellati'&&!image&&!previewFor(p))return '<span class="photo reference"><span>'+html(p.menu.series[0]||'Buccellati')+'</span><small>'+html(p.sku)+'</small><small>官网图片暂缺</small></span>';
  if(!image&&!previewFor(p)&&!chineseNames[p.id])return `<span class="photo placeholder"><span>${html(houses[p.brand][0])}</span><small>${html(p.sku)}</small></span>`;
  const src=localPictures[p.id]?`assets/products/${localPictures[p.id]}.webp`:
    previewFor(p)||image||`assets/products/${p.id}.webp`;
  return `<span class="photo ${p.brand==='miu'&&['鞋履','发夹'].includes(p.type)?'miu-new ':''}${p.image?'remote':'local'}"><img ${compact?'':'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" src="${html(src)}" alt="${html(p.zh)}"><small hidden>${html(p.sku)}</small></span>`;
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(!img.matches?.('.photo img'))return;
  if(img.src.includes('/assets/catalog/')){
    const p=catalog.find(p=>previewFor(p)&&img.src.endsWith(previewFor(p)));
    if(p?.image&&!p.image.endsWith('.svg')){img.src=p.image.replace('.cn/content/','.com/content/');return}
  }
  if(!img.dataset.tried){
    img.dataset.tried='1';
    const src=img.src;
    if(src.includes('.com/content/dam/')){img.src=src.replace('.com/content/dam/','.cn/content/dam/');return}
    if(src.includes('.cn/content/dam/')){img.src=src.replace('.cn/content/dam/','.com/content/dam/');return}
  }
  const ref=img.nextElementSibling;
  const info=img.closest('[data-detail]'),p=info?byId.get(info.dataset.detail):active;
  if(!ref)return;
  const parent=img.parentElement;
  parent.classList.add('reference');
  const series=document.createElement('span');
  series.textContent=p?.menu.series[0]||p?.type||'';
  const msg=document.createElement('small');
  msg.textContent='官网图片暂缺';
  ref.hidden=false;
  parent.replaceChildren(series,ref,msg);
},true);
function favoriteButton(p){
  const liked=saved.has(p.id);
  return `<button class="favorite" data-like="${p.id}" aria-pressed="${liked}" aria-label="${liked?'取消收藏':'收藏'} ${html(p.zh)}">${liked?'已收藏':'收藏'}</button>`;
}
const swatches={'黑色':'#252225','红色':'#cc293c','白色':'#fffefa','灰色':'#87878c','深灰':'#535158',
  '淡棕':'#be9174','蓝色':'#416794','卡其色':'#ad9775','米色18K金':'#e5b699','白18K金':'#e0e1e3','黄18K金':'#edc56b',
  '白金':'#dddfe3','黄金':'#edc56b','玫瑰金':'#e4ad90'};
function colorCount(variants,selected){
  if(variants.length<2)return '';
  const dots=variants.map(v=>swatches[v.color]);
  const palette=dots.every(Boolean)&&new Set(dots).size===dots.length?
    dots.slice(0,3).map(color=>`<i aria-hidden="true" style="background:${color}"></i>`).join(''):'';
  const color=(!palette&&selected.color.length<=5&&selected.color!==selected.sku&&!selected.color.startsWith('色号'))?html(selected.color)+' · ':'';
  return `<span class="color-count">${palette}<span>${color}${variants.length} ${selected.brand==='lv'?'个版本':'色'}</span></span>`;
}
let dutyOnlyDetail=false;
function colorPicker(p){
  const variants=choices(p,dutyOnlyDetail);
  if(variants.length<2)return '';
  const compact=variants.length>3||variants.some(v=>v.color.length>8);
  return `<div class="colors${compact?' many':''}">
    <span>${p.brand==='lv'?'款式':'颜色'}${compact?`<b>${html(p.color)}</b>`:''}</span>
    <div class="color-options" role="group" aria-label="选择款式和颜色">
    ${variants.map(v=>`<button data-variant="${v.id}" aria-pressed="${v===p}" aria-label="${html(v.color)} · ${html(v.sku)}" title="${html(v.color)}">
      ${picture(v,true)}${compact?'':`<span>${html(v.color)}</span>`}
    </button>`).join('')}
    </div>
  </div>`;
}
function cardName(p){
  if(p.brand==='lv'&&p.spec&&p.color!==p.sku&&/speedy/i.test(p.name))return p.name+' · '+p.color;
  if(p.brand==='piaget'&&p.spec&&p.spec!==p.name)return p.name+' · '+p.spec;
  if(p.brand!=='chanel'||p.type!=='首饰')return p.name;
  const width=p.spec.match(/精致款|标准款|奢华款/)?.[0];
  const details=[width,p.spec.includes('钻石')?'镶钻':''].filter(Boolean).join(' ');
  return details?p.name+' · '+details:p.name;
}
// A tax slip is a local estimate for this exact SKU. Never apply it across variants.
const refundSlips=new Map();
function refundForm(p){
  if(!includeTax||channel==='duty')return '';
  const slip=refundSlips.get(p.id)||{};
  const regions=p.prices.filter(([r,price,,shop])=>!shop&&europeVat[r]&&europeRefund(r,price,p.type)[0]>0);
  if(!regions.length)return '';
  return `<details class="tax-slip"><summary>按退税单重算${Object.keys(slip).length?' · 已调整':''}</summary>
    <p>输入此款的当地货币实退金额。留空恢复估算，仅在本次访问有效。</p>
    <form id="slip">${regions.map(([r,price])=>{
      const rate=europeVat[r];
      const [low,,high]=europeRefund(r,price,p.type);
      return `<label>${markets[r][0]} · ${markets[r][1]}<input type="number" inputmode="decimal" min="0" max="${cents(price*rate/(100+rate))}" step="0.01" name="${r}" placeholder="${high>low?low+'–'+high:low}" value="${slip[r]??''}"></label>`;
    }).join('')}<button type="submit">重算比价</button><button type="button" data-revert>恢复估算</button></form></details>`;
}
dialog.addEventListener('submit',e=>{
  if(e.target.id!=='slip')return;
  e.preventDefault();
  const entries=Array.from(new FormData(e.target)).filter(([,v])=>v!=='').map(([r,v])=>[r,Number(v)]);
  receiptRevision++;refundSlips.set(active.id,Object.fromEntries(entries));
  detail();dialog.scrollTop=0;
});
const filters=$('#filters'),refine=$('#refine');
let selectedYear='',facetItems=[],draft=null;
function tagsFor(p){return brand.value?p.menu.tags:p.subtypes}
function accepts(p,kind,series,date){
  return (!kind||tagsFor(p).includes(kind))&&(!series||p.menu.series.includes(series))&&(!date||String(p.year)===date);
}
function facetOptions({kind,series,date}){
  const b=brand.value;
  const types=new Set(),lines=new Set(),years=new Set(),styles=new Set();
  for(const p of facetItems){
    const tag=!kind||tagsFor(p).includes(kind),line=!series||p.menu.series.includes(series),time=!date||String(p.year)===date;
    if(tag&&line&&p.year)years.add(p.year);
    if(line&&time&&(category||b))for(const t of tagsFor(p))types.add(t);
    if(tag&&time&&b)for(const t of p.menu.series)lines.add(t);
    if(tag&&line&&time)styles.add(p.styleKey);
  }
  const tagOrder=category==='首饰'?jewelsByBrand[b]||jewels:category==='包袋'?shapes[b]||bagTypes.map(t=>t[0]):
    category==='鞋履'?shoeTypes.map(t=>t[0]):Object.keys(fashionTypes[category]||{});
  const lineOrder=(seriesTests[b]?.[category]||[]).map(t=>t[0]);
  function group(key,label,options,current,order){
    if(!options.size)return '';
    const list=[...new Set([...order.filter(t=>options.has(t)),...options])];
    if(key==='bag'&&list.length===1&&!current&&facetItems.every(p=>tagsFor(p).includes(list[0])))return '';
    return '<div class="menu-group"><h3>'+label+'</h3><div>'+['',...list].map(v=>
      '<button data-'+key+'="'+html(v)+'" aria-pressed="'+(current===v)+'">'+html(v||'全部')+'</button>').join('')+'</div></div>';
  }
  return {
    markup:group('bag',category==='包袋'?'包型':category==='鞋履'?'鞋型':'品类',types,kind,tagOrder)+group('collection','系列',lines,series,lineOrder),
    years:[...years].sort((a,b)=>b-a),count:styles.size
  };
}
function drawFilters(state){
  const {markup,years,count}=facetOptions(state);
  const focus=document.activeElement,body=$('.filter-body'),scroll=body.scrollTop;
  if($('#facets').innerHTML!==markup)$('#facets').innerHTML=markup;
  $('#yearFilter').hidden=!years.length;
  const options='<option value="">全部年份</option>'+years.map(n=>'<option value="'+n+'">'+n+' 年</option>').join('');
  if(year.innerHTML!==options)year.innerHTML=options;
  year.value=state.date;
  $('[data-apply]').textContent='查看 '+(destination&&!term?Math.min(count,50):count).toLocaleString()+' 款';
  const chosen=[bagType,collection,selectedYear].filter(Boolean);
  refine.hidden=!markup&&!years.length;
  $('#refine span').textContent=chosen.length?chosen.join(' · '):'筛选';
  if(filters.open&&focus?.matches('[data-bag],[data-collection]')){
    const selected=focus.hasAttribute('data-bag')?'[data-bag]':'[data-collection]';
    $('#facets').querySelector(selected+'[aria-pressed=true]')?.focus({preventScroll:true});
  }
  body.scrollTop=scroll;
}
function currentFilters(){return {kind:bagType,series:collection,date:selectedYear}}
function clearFacets(){collection=bagType=selectedYear=''}
function editFilters(change){
  Object.assign(draft,change);
  drawFilters(draft);
}
refine.onclick=()=>{
  draft=currentFilters();drawFilters(draft);
  filters.showModal();$('.filter-body').scrollTop=0;
  filters.style.height=filters.getBoundingClientRect().height+'px';
};
filters.onclose=()=>{
  draft=null;filters.style.height='';
  if(refreshPending){refreshPending=false;render()}else if(!dialog.open)drawFilters(currentFilters());
};
$('[data-apply]').onclick=()=>{
  ({kind:bagType,series:collection,date:selectedYear}=draft);
  filters.close();update(true);
};
$('[data-reset]').onclick=()=>editFilters({kind:'',series:'',date:''});
year.onchange=()=>editFilters({date:year.value});
function tripFocus(p,cn,local,others){
  if(!destination)return '';
  const name=markets[destination][0],place=flag(destination)+name;
  if(!local)return '<p class="place-note">'+place+' · 当前款式或渠道暂无可换算的报价</p>';
  const saving=Math.round(cn.cny-local.cny);
  const msg=saving===0?'与内地同价':(saving>0?'比内地省 ':'比内地贵 ')+money(Math.abs(saving));
  const extra=others.includes(local)?'':'<div class="quotes extra-price">'+rowView(local,cn,false)+'</div>';
  return '<div class="place-note">'+place+'预计到手 <strong>'+money(local.cny)+'</strong> · '+msg+'</div>'+extra;
}
function card(p,ranked=null,position=0){
  if(ranked){
    const {local,mainland,save}=ranked;
    const localLabel=markets[local.region][0]+(local.shop?'免税':'到手');
    return `<article class="card" data-position="${position}">
      <button class="open" data-detail="${p.id}">
        ${picture(p)}<span class="rank-num">${String(position).padStart(2,'0')}</span>
        <span class="card-line"><strong>${html(houses[p.brand][0])}</strong>${colorCount(choices(p,dutySearch(term)),p)}</span>
        <span class="name">${html(cardName(p))}</span>
        ${p.brand==='buccellati'?'<span class="material">'+html(p.spec)+'</span>':''}
        <span class="primary"><b>≈ ${money(local.cny)}</b><span>${flag(local.region)}${localLabel}</span></span>
        <span class="ref">内地 ${money(mainland.price)}<em>${Math.round(save)===0?'同价':(save>0?'省 ':'贵 ')+money(Math.abs(save))}</em></span>
      </button></article>`;
  }
  const dutyOnly=dutySearch(term);
  const {best,others,mainland,save,missing,uncertain}=compare(p,forex?.rates,dutyOnly?'duty':'all',true,refundSlips.get(p.id));
  const variants=choices(p,dutyOnly);
  const label=p.archived?markets[best.region][0]+'历史价':others.length?markets[best.region][0]+(best.shop?'免税':'')+(others.length===1?'参考价':uncertain?'预估最低':'已查最低'):missing.length?'内地参考价':'中国内地';
  return `<article class="card">
    <button class="open" data-detail="${p.id}">
      ${picture(p)}
      <span class="card-line"><strong>${html(houses[p.brand][0])}</strong>${colorCount(variants,p)}</span>
      <span class="name">${html(cardName(p))}</span>
      ${p.brand==='buccellati'?'<span class="material">'+html(p.spec)+'</span>':''}
      <span class="primary"><b>${others.length?'≈ ':''}${money(best.cny)}</b><span>${flag(best.region)}${label}</span></span>
      <span class="ref">${others.length?`内地 ${money(mainland.price)}${Math.round(save)>0?`<em>省 ${money(save)}</em>`:' · 内地更低'}`:missing.length?(loading?'正在换算':'汇率暂缺'):'暂无其他地区报价'}</span>
    </button>
  </article>`;
}
const grid=items=>`<div class="grid">${items.map(p=>card(p)).join('')}</div>`;
function recentMarkup(){
  return searches.length?`<div class="terms"><span>最近搜过</span>${searches.slice(0,4).map(t=>`<button data-search="${html(t)}">${html(t)}</button>`).join('')}</div>`:'';
}
const suggestions=$('#suggestions');
const allTypes=['首饰','包袋','腕表','围巾','鞋履','发夹','羽绒服','成衣'];
const hot=['VCA 紫五花','Chanel CF','迷你戴妃包','LV Speedy 20'];
const placeAliases={香港:'hk',澳门:'mo',东京:'jp',大阪:'jp',首尔:'kr',巴黎:'fr',伦敦:'gb',米兰:'it',泰国:'th',澳洲:'au'};
const brandNames=new Map();
for(const [key,[label,cn,aliases]] of Object.entries(houses)){
  for(const alias of [key,label,cn,...aliases.split(' ')])brandNames.set(norm(alias),key);
}
// Recognise complete names only. An explicit selector always wins over a keyword.
function decodeSearch(value){
  let region=where.value,house=brand.value;
  const parts=value.trim().split(/\s+/).filter(Boolean);
  const name=parts[0];
  const place=supported.find(k=>markets[k][0]===name||placeAliases[name]===k);
  if(place&&(!region||region===place))region=place,parts.shift();
  for(let n=Math.min(parts.length,4);n>=1;n--){
    // In global free text, leave a multi-word product name editable as typed.
    if(!region&&!house&&n<parts.length)break;
    const key=brandNames.get(norm(parts.slice(0,n).join(' ')));
    if(key&&(!house||house===key)){house=key;parts.splice(0,n);break}
  }
  return {region,house,text:parts.join(' ')};
}
function withQuote(p,region,t){
  return !region||(!p.archived&&p.prices.some(q=>q[0]===region&&(!dutySearch(t)||q[3])));
}
function localOffers(items){
  const rows=[];
  for(const p of items){
    const {mainland,local}=compare(p,forex?.rates,dutySearch(term)?'duty':'all',true,refundSlips.get(p.id),destination);
    if(local&&mainland)rows.push({p,local,mainland,save:mainland.cny-local.cny});
  }
  return rows.sort((a,b)=>b.save-a.save||a.p.sku.localeCompare(b.p.sku));
}
function tripRows(matches){
  if(term)return localOffers(matches.filter(p=>withQuote(p,destination,term)));
  if(rankRates!==forex?.rates||rankRegion!==destination||rankRevision!==receiptRevision){
    rankData=rankedDestination(catalog,destination,forex?.rates,refundSlips);
    rankRates=forex?.rates;rankRegion=destination;rankRevision=receiptRevision;
  }
  if(brand.value){
    const chosen=rankData.find(r=>r.brand===brand.value);
    return chosen?.rows||localOffers(matches.filter(p=>withQuote(p,destination,'')));
  }
  return rankData.flatMap(r=>r.rows).sort((a,b)=>b.save-a.save||a.p.sku.localeCompare(b.p.sku));
}
function renderLeaders(rows){
  // Take the largest qualifying difference per brand, before truncating to 50 styles.
  const selected=new Map();
  if(destination&&!term&&!brand.value)for(const r of rows){
    if(!selected.has(r.p.brand))selected.set(r.p.brand,r.save);
  }
  const list=Array.from(selected,([brand,best])=>({brand,best})).sort((a,b)=>b.best-a.best||a.brand.localeCompare(b.brand));
  const el=$('#leaders');
  el.hidden=!list.length;
  if(el.hidden){el.replaceChildren();return}
  const nav='<div class="rank-list">'+list.map((r,i)=>
    '<button data-rank="'+r.brand+'"><i>'+String(i+1).padStart(2,'0')+'</i><span>'+houses[r.brand][1]+
    '<small>最高省 '+money(r.best)+'</small></span></button>').join('')+'</div>';
  if(el.innerHTML!==nav)el.innerHTML=nav;
}
function renderTabs(types){
  const tabs=$('#categories');
  const values=types.length>1?['',...types]:types;
  const current=[...tabs.children];
  if(tabs.dataset.brand!==brand.value||current.length!==values.length||current.some((e,i)=>e.dataset.type!==values[i])){
    tabs.dataset.brand=brand.value;
    tabs.innerHTML=values.map(k=>'<button data-type="'+k+'">'+(departmentLabel(brand.value,k)||'全部')+'</button>').join('');
  }
  for(const button of tabs.children){
    const selected=category===button.dataset.type||types.length===1;
    button.setAttribute('aria-pressed',String(selected));
    if(selected&&tabs.clientWidth){
      const box=tabs.getBoundingClientRect(),rect=button.getBoundingClientRect();
      if(rect.left<box.left||rect.right>box.right)tabs.scrollLeft+=rect.left-box.left-(box.width-rect.width)/2;
    }
  }
}
function render(){
  const b=brand.value,place=markets[destination]?.[0];
  where.value=destination;
  $('#whereLabel').textContent=place||'全部目的地';
  $('#brandLabel').textContent=houses[b]?.[1]||'全部品牌';
  $('[data-mine]').classList.toggle('has-likes',saved.size>0);
  $('#clear').hidden=!query.value;
  const quick=$('#quick');
  const busy=!!(b||destination||term||mine||category||selectedYear);
  const description=destination?(term?'按与内地的价差排序':'按单款可省金额排序 · 最多 50 款'):'';
  const shortcuts=busy?(description?'<span>'+description+'</span>':'')+'<button data-home>清除全部 '+icon('x')+'</button>':
    '<span>热搜</span>'+hot.map(t=>'<button data-search="'+t+'">'+t+'</button>').join('');
  if(quick.innerHTML!==shortcuts)quick.innerHTML=shortcuts;
  const personal=$('#personal');
  const recent=onePerStyle([...saved].reverse().concat(visits).map(k=>byId.get(k)).filter(Boolean));
  personal.hidden=busy||(!recent.length&&!searches.length);
  const picks=personal.hidden?[]:recent.slice(0,4);
  personal.innerHTML=personal.hidden?'':'<section><div class="sectiontitle"><h2>心动</h2><button data-mine>查看全部 '+icon('arrow')+'</button></div>'+
    recentMarkup()+(picks.length?grid(picks):'')+'</section>';
  const shown=new Set(picks.map(styleOf));
  const source=mine?recent:order;
  const matches=matchesFor(term,source.filter(p=>(!b||p.brand===b)&&!shown.has(p.styleKey)));
  // Keep URL filters and controls intact while the initial currency request is pending.
  if(destination&&destination!=='sy'&&!forex){
    $('#leaders').hidden=true;
    $('#controls').hidden=true;
    results.innerHTML='<div class="empty">'+(loading?'正在读取汇率…':'暂时无法换算。<button data-refresh>重新读取汇率</button>')+'</div>';
    return;
  }
  $('#controls').hidden=false;
  const rows=destination?tripRows(matches):null;
  const available=rows?rows.map(r=>r.p):matches;
  const types=(departments[b]||allTypes).filter(t=>available.some(p=>p.type===t));
  if(category&&!types.includes(category)){category='';clearFacets()}
  if(b&&types.length===1)category=types[0];
  facetItems=category?available.filter(p=>p.type===category):available;
  if(!category&&!b)bagType=collection='';
  if(!b)collection='';
  if(!facetItems.some(p=>accepts(p,bagType,collection,selectedYear)))clearFacets();
  drawFilters(currentFilters());
  renderTabs(types);
  const fits=p=>(!category||p.type===category)&&accepts(p,bagType,collection,selectedYear);
  const matched=facetItems.filter(fits);
  renderLeaders(rows?.filter(r=>fits(r.p)));
  const items=rows?topStyles(rows,fits):cardsFor(matched);
  const more=!rows&&items.length>limit;
  const name=mine?'我的心动':term?'搜索结果':b?houses[b][1]:place?place+'精选':category||selectedYear?'筛选结果':'热门推荐';
  const quantity=rows&&items.length?(items.length===50?'前 ':'')+items.length+' 款':items.length.toLocaleString()+' 款'+(matched.length>items.length?' · '+matched.length.toLocaleString()+' 个货号':'');
  $('#heading').innerHTML='<h2>'+name+'</h2><small role="status">'+(busy?quantity:'')+'</small>';
  const history=mine?'<div class="history">'+recentMarkup()+(visits.length||searches.length?'<button data-erase>清除浏览和搜索记录</button>':'')+'</div>':'';
  const noLocal=place&&matches.length;
  const empty=noLocal?'当前匹配的商品暂无可换算的'+place+'报价。':mine?'浏览或收藏过的款式会出现在这里。':'没有匹配的商品，试试其他关键词或品牌。';
  const retry=noLocal?'<button data-global>查看其他目的地</button>':busy?'<button data-home>返回首页</button>':'';
  const list=rows?'<div class="grid">'+items.map((row,i)=>card(row.p,row,i+1)).join('')+'</div>':grid(items.slice(0,limit));
  results.innerHTML=history+(items.length?list:'<div class="empty">'+empty+retry+'</div>')+
    (more?'<button class="more" data-more>查看更多 '+icon('down')+'</button>':'');
}
function suggest(){
  const t=query.value.trim();
  $('#clear').hidden=!query.value;
  if(!t){suggestions.hidden=true;return}
  const {house,region,text}=decodeSearch(t);
  const matched=find(text,order.filter(p=>(!house||p.brand===house)&&withQuote(p,region,text)));
  suggestions.innerHTML=matched.slice(0,4).map(p=>'<button type="button" data-detail="'+p.id+'" data-suggest>'+picture(p,true)+
    '<span>'+html(houses[p.brand][1])+' · '+html(p.zh)+'<small>'+html(p.sku)+'</small></span>'+icon('link')+'</button>').join('')+
    '<button type="submit">'+(region?'查看'+markets[region][0]+'比价':matched.length?'查看全部 '+matched.length+' 款':'没有匹配的作品，试试其他关键词')+icon('arrow')+'</button>';
  suggestions.hidden=false;
}
function remember(t){
  if(t){searches=[t,...searches.filter(q=>q!==t)].slice(0,8);write('queries',searches)}
}
function syncQuery(){
  const url=new URL(location.href);
  const params={to:destination,brand:brand.value,q:term,category,kind:bagType,series:collection,year:selectedYear,mine:mine?'1':''};
  for(const [key,v] of Object.entries(params))v?url.searchParams.set(key,v):url.searchParams.delete(key);
  if(url.href!==location.href&&url.protocol.startsWith('http'))history.pushState(null,'',url);
}
function update(keepControls=false){
  const bar=$('#controls');
  const y=bar.getBoundingClientRect().top;
  suggestions.hidden=true;limit=12;render();syncQuery();
  if(keepControls){
    const target=Math.max(0,Math.min(y,window.innerHeight-bar.offsetHeight-100));
    window.scrollBy(0,bar.getBoundingClientRect().top-target);
  }
}
function search(t,parse=true){
  const {region,house,text}=parse?decodeSearch(t):{region:where.value,house:brand.value,text:t.trim()};
  if(text!==term||brand.value!==house){category='';clearFacets()}
  query.value=term=text;brand.value=house;destination=region;
  if(parse)remember(t.trim());
  mine=false;update();
}
function reset(toMine=false){
  destination=where.value=term=query.value=category=brand.value='';clearFacets();mine=toMine;
  update();window.scrollTo(0,0);
}
function restore(){
  const params=new URLSearchParams(location.search);
  destination=where.value=supported.includes(params.get('to'))?params.get('to'):'';
  brand.value=Object.hasOwn(houses,params.get('brand'))?params.get('brand'):'';
  term=query.value=(params.get('q')||'').trim().slice(0,100);
  mine=params.get('mine')==='1'&&!term&&!brand.value&&!destination;
  category=params.get('category')||'';bagType=params.get('kind')||'';collection=params.get('series')||'';
  selectedYear=params.get('year')||'';
  suggestions.hidden=true;limit=12;render();
}
function toggleLike(k){
  if(!saved.delete(k))saved.add(k);
  write('saved',[...saved]);
  $('[data-mine]').classList.toggle('has-likes',saved.size>0);
  const button=dialog.querySelector('[data-like]');
  button.outerHTML=favoriteButton(active);
  dialog.querySelector('[data-like]').focus({preventScroll:true});
}
function rowView(r,mainland,winner){
  const {region,currency,price,url,shop,rule,refund}=r;
  const delta=Math.round(mainland.price-r.cny);
  const source=shop?shops[shop][0]:region==='cn'?'品牌官网':'品牌门店';
  const raw=forex?.rates[currency];
  return `<div class="quote ${region===destination?'picked ' : ''}${winner?'winner':''}">
    <div><strong>${flag(region)}${markets[region][0]}</strong><small>${link(url,source)}</small></div>
    <div>${r.listPrice>r.price?`<small><s>${money(r.listPrice,currency)}</s></small>`:''}<b>${money(price,currency)}</b><small>${currency==='CNY'?'人民币':raw?.isk?`${raw.cny} ÷ ${raw.isk}`:raw?`汇率 ${raw.raw} / 100`:'汇率暂缺'}</small></div>
    <div><b>${refund?'−'+money(refund,currency):'—'}</b><small>${html(rule)}</small></div>
    <div><b>${Number.isFinite(r.cny)?money(r.cny):'—'}</b><small>${region==='cn'?'内地参考价':delta?`${delta>0?'省 ':'贵 '}${money(Math.abs(delta))}`:delta===0?'与内地同价':'暂无法换算'}</small></div>
  </div>`;
}
const closeBtn=`<button class="close" data-close aria-label="关闭">${icon('x')}</button>`;
function detail(){
  const p=active;
  const {best,others,mainland,save,missing,count,uncertain,local}=compare(p,forex?.rates,channel,includeTax,refundSlips.get(p.id),destination);
  const title=p.archived?markets[best.region][0]+' · 官网历史价':others.length?`${markets[best.region][0]}${best.shop?'免税店':''} · ${count===1?'参考价':uncertain?'预估最低':'已查最低'}`:'中国内地参考价';
  const toCompare=others.length?`已比较 ${count} 个其他地区${count>5?'，仅列最低的 5 个':''}`:missing.length?'最新汇率暂不可用，以下仅列官网原价':channel==='duty'?'未查到此版本的免税店公开价':'暂未查到同货号的境外门店价';
  const allColors=choices(p);
  const dutyColors=allColors.filter(v=>v.prices.some(q=>q[3]));
  const allStores=new Set(allColors.flatMap(v=>v.prices.filter(q=>q[0]!=='cn'&&!q[3]).map(q=>q[0])));
  const storeCount=p.prices.filter(q=>q[0]!=='cn'&&!q[3]).length;
  const info=[];
  if(p.brand==='cartier'&&['B4233000','B4231100'].includes(p.sku))info.push('三亚中免未区分镀铑与非镀铑白金，此款不计入该报价。');
  if(p.archived)info.push('Duma 是此款的常用昵称。2026 高级手工坊系列官网页面已下架，所列为历史标价，按所示牌价换算。');
  if(allColors.length>1&&channel!=='duty'&&allStores.size>storeCount)info.push(`当前版本查到 ${storeCount} 地门店价，另有 ${allStores.size-storeCount} 地只查到其他版本。`);
  if(dutyColors.length&&dutyColors.length<allColors.length&&channel!=='retail'){
    const list=dutyColors.length<=2?dutyColors.map(v=>v.color).join('、'):dutyColors.length+' 个配色';
    info.push(`仅${list}有免税店报价。`);
  }
  const scroll=dialog.scrollTop;
  dialog.innerHTML=`${closeBtn}<div class="summary">
    ${picture(p,true)}
    <div><div class="brandname">${houses[p.brand][1]} · ${houses[p.brand][0]}</div>
      ${p.year?`<p>${p.year} 年系列</p>`:''}
      <h2 id="detailTitle">${html(p.zh)}</h2>
      ${p.spec&&!p.zh.includes(p.spec)?`<p>${html(p.spec)}</p>`:''}
      <div class="meta">${html(p.sku)} ${favoriteButton(p)}</div></div></div>
    ${colorPicker(p)}
    <div class="verdict"><div><span>${flag(best.region)}${title}</span><strong>${money(best.cny)}</strong></div>
      ${save>0?`<em>比内地省 ${money(save)}</em>`:''}</div>
    <div class="channel">${[['all','全部渠道'],['retail','普通门店'],['duty','免税店']].map(([k,v])=>`<button data-channel="${k}" aria-pressed="${k===channel}">${v}</button>`).join('')}
      <label><input type="checkbox" id="deduct" ${includeTax?'checked':''}>计入退税及返点</label></div>
    ${info.length?`<p class="color-note">${html(info.join(''))}</p>`:''}
    ${tripFocus(p,mainland,local,others)}
    <div class="quotes">
      <div class="quote columns"><span>购买地</span><span>官网原价</span><span>预计退税 / 返点</span><span>预计到手</span></div>
      ${rowView(mainland,mainland,others.length&&best===mainland)}
      ${(others.length?others:[...new Map(missing.map(q=>[q.region,q])).values()].slice(0,5)).map(r=>rowView(r,mainland,r===best)).join('')}
    </div>
    ${refundForm(p)}
    <div class="fine"><p>${uncertain?'退税区间有重叠，实际最低价可能变化。':''}${toCompare}${others.length&&missing.length?'，另有地区缺汇率':''}。${others.length&&includeTax?'退税以实际退税单为准。':''}不含入境税及支付费用。</p>
      ${p.brand==='piaget'?'<p>按伯爵各地官网目录的同一货号比价。欧洲共用商品页请切换至对应国家查看。</p>':''}
      ${p.note?`<p>${html(p.note)}</p>`:''}
      ${p.prices.some(q=>q[3]==='sanya')&&channel!=='retail'?`<p>中国三亚采用中免海南线上离岛免税报价，须符合离岛条件，线下价格及库存可能不同。中免标注「${html(p.prices.find(q=>q[3]==='sanya')[5])}」，按${p.brand==='cartier'?'系列、金属和规格匹配，未展示完整货号':'款号、材质和色号匹配'}。</p>`:''}
      ${p.prices.some(q=>q[0]==='kr'&&q[3])?'<p>韩国免税店为官网活动价快照，优惠可能已结束。划线价为免税原价，线上活动未确认可叠加普通团返点。</p>':''}
      <p>官网报价整理于 ${p.brand==='buccellati'?'2026-12-28':checkedAt} · ${fxLabel()} <button data-guide>比价说明 ${icon('link')}</button></p></div>`;
  dialog.scrollTop=scroll;
  const selected=dialog.querySelector('[data-variant][aria-pressed=true]');
  if(selected){
    const track=selected.parentElement;
    track.scrollLeft=selected.offsetLeft-(track.clientWidth-selected.offsetWidth)/2;
  }
}
function recordVisit(p){
  visits=[p.id,...visits.filter(k=>byId.get(k)?.styleKey!==p.styleKey)].slice(0,24);
  write('visits',visits);
}
function selectVariant(k){
  const next=byId.get(k);
  if(!active||!next||active===next||!choices(active,dutyOnlyDetail).includes(next))return;
  active=next;
  recordVisit(active);
  detail();
  dialog.querySelector('[data-variant][aria-pressed=true]')?.focus({preventScroll:true});
}
function openItem(k,fromSuggestion=false){
  returnToSearch=fromSuggestion;detailRevision=receiptRevision;active=byId.get(k);if(!active)return;
  dutyOnlyDetail=dutySearch(fromSuggestion?query.value:term)&&active.prices.some(q=>q[3]);
  channel=dutyOnlyDetail?'duty':'all';includeTax=true;suggestions.hidden=true;
  recordVisit(active);
  detail();dialog.showModal();dialog.scrollTop=0;
}
function fxLabel(){
  const dates=[...new Set(Object.values(forex?.rates||{}).filter(v=>!v.isk).map(v=>v.published))].sort();
  if(!dates.length)return loading?'正在获取汇率':'牌价暂不可用';
  const label=Date.now()-Date.parse(dates[0])>6*3600000?'中行历史牌价':'中行牌价';
  return label+' '+dates[0].replace('T',' ').slice(0,16)+'（北京时间）';
}
function coverageInfo(){
  const dutyCount=catalog.filter(p=>p.prices.some(q=>q[3])).length;
  const rows=Object.entries(houses).map(([b,[,name]])=>{
    const items=catalog.filter(p=>p.brand===b);
    const sizes=items.map(p=>new Set(p.prices.map(q=>q[0])).size-1);
    const duty=items.filter(p=>p.prices.some(q=>q[3])).length;
    return `<tr><th scope="row">${name}</th><td>${items.length}</td><td>${sizes.filter(n=>n).length}</td><td>${sizes.filter(n=>n>=5).length}</td><td>${duty}</td></tr>`;
  });
  return `<p>免税店已匹配 ${find('免税店').length} 款、${dutyCount} 个货号。中国三亚 ${catalog.filter(p=>p.prices.some(q=>q[3]==='sanya')).length} 个，韩国 ${catalog.filter(p=>p.prices.some(q=>q[0]==='kr'&&q[3])).length} 个。韩国按免税店完整货号核对。三亚采用中免海南线上标价，部分商品按唯一对应的款式、材质和规格核对，详情标明依据。<button data-duty>查看免税店商品 ${icon('arrow')}</button></p>
    <details><summary>查看品牌与地区覆盖</summary>
    <table><thead><tr><th>品牌</th><th>内地</th><th>有其他报价</th><th>其他 ≥ 5 地</th><th>免税店</th></tr></thead><tbody>${rows.join('')}</tbody></table>
    <p>按货号去重，免税店计入所在地区。0 表示尚无匹配报价。</p>
    <p>各品牌分别按官网目录、品名和商品页整理品类与系列，保留本站已收录的商品。包型可以重叠。布契拉提另按完整货号区分耳环与吊坠。没有核实系列的商品可从「全部」查看。</p>
    <p><a href="collection-report.csv" download="品牌补采与缺口.csv">补采情况与缺口</a>　<a href="category-coverage.csv" download="各品牌品类及官网示例.csv">品类与官网示例</a>　<a href="coverage.csv" download="各品牌地区报价覆盖.csv">下载各地区明细</a>　<a href="duty-free.csv" download="免税店报价及来源.csv">下载免税店报价及来源</a></p></details>`;
}
function explain(){
  const sources=[
    ['https://www.rd.go.th/fileadmin/user_upload/kortor/vat_refund/PDF/Vat-Refund-Sheetupdate.pdf','泰国退税表'],
    ['https://www.boe.es/buscar/act.php?id=BOE-A-2012-15104','西班牙退税分档表'],
    ['https://www.globalblue.com/en/shoppers/how-to-shop-tax-free/destinations/iceland','冰岛退税条件'],
    ['https://www.cph.dk/en/shopping-dining/shopping-options/customs-regulations-vat-refunds','丹麦退税区间'],
    ['https://vatrefund.adm.gov.it/howto','意大利旅客退税条件'],
    ['https://www.estv.admin.ch/en/tax-free-for-tourists','瑞士退税'],
    ['https://www.japan.travel/en/us/blog/everything-you-need-to-know-japans-new-tax-free-shopping-system/','日本退税'],
    ['https://www.abf.gov.au/entering-and-leaving-australia/TOURIST-REFUND-SCHEME','澳洲退税'],
    ['https://www.globalblue.com/en/shoppers/how-to-shop-tax-free/destinations/norway/','挪威退税'],
  ];
  guide.innerHTML=`${closeBtn}<h2 id="guideTitle">比价说明</h2>
  <h3>官网报价</h3><p>共 ${styleGroups.size.toLocaleString()} 款，涵盖 ${catalog.length.toLocaleString()} 个有中国内地官网价的货号，其中 ${catalog.filter(p=>p.prices.length>1).length.toLocaleString()} 个有其他地区报价。同款按所选版本独立比价。部分地区的价格来自官网目录，链接会打开相应列表。系列年份仅按官网明确标注收录，跨年系列取起始年。筛选年份时隐藏未标注商品。基准目录采集于 ${checkedAt}。布契拉提于 2026-12-28 复核，部分价格来自品牌官网收录页，页面快照可能早于整理日期。点击渠道名称可查看原页。售罄、调价及地区限定款以官网为准。</p>
  <p>同一地区取价低的渠道。内地价之外列出最便宜的 5 个地区，另标出所选目的地。缺报价的地区不参与排序。</p>
  <h3>按目的地</h3><p>预计可省金额为内地官网价减去当地预计到手价。品牌按单款最高可省金额排序，不代表全品牌的平均折扣。选定品牌和品类后，先按具体货号算价，再取同款中价差最大的配色，最多列出 50 款。相同地区的普通门店和免税店取较低价。历史下架款、没有当地报价、无法换算和不比内地便宜的商品不上榜。按货号或关键词搜索时，也会展示比内地贵的当地报价。若填过退税单，本次浏览将按填写的金额重算。</p>
  ${coverageInfo()}
  <h3>汇率与计算</h3><p>（官网原价 − 退税或返点）× 每百外币的人民币牌价 ÷ 100。使用${link(forex?.source||'https://www.boc.cn/sourcedb/whpj/','中国银行')}现汇卖出价原值计算，结果取整展示。冰岛克朗按${link('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml','欧洲央行')}同日人民币与冰岛克朗报价换算。本站每 15 分钟尝试更新一次，任务可能延迟。若更新失败，继续使用上次成功取得的牌价。中行时间为北京时间，冰岛克朗单独标注欧洲央行报价日期。</p>
  <div class="refresh"><span>${fxLabel()}</span><button data-refresh ${loading?'disabled':''}>${loading?'刷新中…':'重新读取'}</button></div>
  ${forex?`<details><summary>查看原始汇率</summary>${Object.entries(forex.rates).map(([key,v])=>`<p>${currencies[key][0]} · ${v.isk?`${v.cny} ÷ ${v.isk}`:`${v.raw} 元 / 100 ${key}`} · ${v.published.slice(0,16).replace('T',' ')}</p>`).join('')}</details>`:'<p>无法获取牌价时暂停换算。请稍后再试。</p>'}
  <h3>退税和韩国返点</h3>
  <p>按单件购物、符合游客退税资格估算。韩国普通门店按环球退税表分档，满 600 万韩元按含税价中的增值税退 90%，向下取整至千韩元。曼谷按泰国税务局分档表计算。</p>
  <p>韩国免税店采用免税店官网公开价，只在已核实品牌、品类和门店返点时抵扣。普通团需满足线下参与条件。${link(rebateProfile,'返点表')}按月核对，缺项沿用最近有效记录，首次缺失不抵扣。</p>
  <details><summary>查看已核实的门店返点</summary>${rebateHistory.slice().reverse().map(b=>`<h4>${html(b.title)} · ${b.date}</h4>${Object.entries(b.rates).map(([key,r])=>`<p>${houses[key.split(':')[0]][1]}${key.split(':')[1]}<br>${Object.entries(r).map(([s,v])=>shops[s][0]+' '+v+'%').join('、')}</p>`).join('')}<p>有返点的品类满 ${b.extraFromUSD} 美元另加 ${b.extraPoints} 个百分点。</p>`).join('')}</details>
  <p>单件按当地含税金额选档。西班牙使用法定最低退款额。法国、意大利分别参考退税机构和公开分档指南。只有区间时取下限，详情页可按实际退税单重算。</p>
  <details><summary>查看欧洲退税门槛与分档</summary>
  <p>${link('https://www.boe.es/buscar/act.php?id=BOE-A-2012-15104','西班牙')} · 普通税率商品，€100 以内退 10.5%，至 €1,000 每 €25 一档定额。其后至 €1,500、2,000、3,000、4,000、5,000 分别退 13.7%、14.05%、14.5%、14.9%、15.3%，超过 €5,000 退 15.7%。</p>
  <p>${link('https://help.zapptax.com/en/articles/6385658-what-is-the-refund-rate','法国 · ZappTax')} · €100.01 起，按单件可开合规发票估算。至 €500、1,000、5,000、10,000 和超过 €10,000，分别退价内增值税的 70%、75%、80%、85%、90%。普通门店直接退税的比例可能不同。</p>
  <p>${link('https://milanostyle.com/ultimate-guide-to-tax-free-shopping-in-italy/','意大利 · 参考分档')} · €70.01 起，低于 €1,700 约 11.6%–13.2%，至 €3,000 约 13.2%–14.1%，其后至 €5,000、8,000 和超过 €8,000 分别按 14%、15%、15.5% 估算。</p>
  <p>北欧四地按单张小票估算。首档须超过起退门槛，之后达到分界金额就进入下一档。</p>
  ${Object.entries(nordicBands).map(([cc,bands])=>`<p><strong>${markets[cc][0]}</strong> · ${markets[cc][1]}，超过 ${({dk:300,no:315,fi:40,is:12000})[cc].toLocaleString('zh-CN')} 退 ${bands[0][1]}%${bands.slice(1).map(([n,pct])=>'，满 '+n.toLocaleString('zh-CN')+' 退 '+pct+'%').join('')}。</p>`).join('')}
  <p>${link('https://www.estv.admin.ch/en/tax-free-for-tourists','瑞士')} · 单笔满 300 CHF。标准增值税为 ${link('https://www.estv.admin.ch/de/erhoehung-mwst-steuersaetze-2024','8.1%')}，实际退款参考 ${link('https://www.weareplanet.com/blog/top-10-tax-free-shopping-destinations','Planet 的 4.5%–5.4% 区间')}，默认按下限估算。</p>
  <p>${link('https://www.gov.uk/tax-on-shopping/taxfree-shopping','英国')} · 按英格兰、苏格兰、威尔士门店购物并随身带离，不计退税。</p></details>
  <p>日本和澳大利亚按价内消费税额估算，未扣服务费。关闭退税及返点可直接比较标价。</p>
  <div class="sources">${sources.map(([url,label])=>link(url,label)).join('')}</div>`;
  if(!guide.open){guide.showModal();guide.scrollTop=0}
}
async function refresh(){
  if(loading)return;
  clearTimeout(refreshTimer);
  if(filters.open||dialog.open||(guide.open&&arguments[0]!==true)){
    refreshTimer=setTimeout(refresh,15000);return;
  }
  const previous=forex?.rates;
  loading=true;if(guide.open)explain();
  try{
    const url='./rates.json?ts='+Math.floor(Date.now()/60000);
    const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(13500)});
    if(!response.ok)throw Error();
    const data=await response.json();
    if(!['https://www.boc.cn/sourcedb/whpj/','https://www.bankofchina.com/sourcedb/whpj/'].includes(data.source)||data.basis!==100||!data.rates||data.column!=='现汇卖出价')throw Error();
    for(const [key,v] of Object.entries(data.rates)){
      if(!Object.hasOwn(currencies,key)||!/^\d+(?:\.\d+)?$/.test(v.raw)||!(Number(v.raw)>0)||!/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d\+08:00)?$/.test(v.published)||!Number.isFinite(Date.parse(v.published)))throw Error();
    }
    if(!['JPY','EUR','HKD','KRW'].every(k=>data.rates[k]))throw Error();
    if(Object.entries(data.rates).some(([k,v])=>k==='ISK'?![v.cny,v.isk].every(val=>/^\d+(?:\.\d+)?$/.test(val)&&Number(val)>0):!!v.isk))throw Error();
    forex=data;
  }catch{/* 网络中断时保留本次浏览已读取的牌价及其原始时间。 */}
  loading=false;$('#fx').textContent=fxLabel();
  if(!previous||JSON.stringify(previous)!==JSON.stringify(forex?.rates)){
    if(!dialog.open&&!filters.open)render();
    else refreshPending=true;
    if(dialog.open&&!previous&&!dialog.querySelector('.tax-slip[open]'))detail();
  }
  if(guide.open)explain();
  clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,60000);
}
for(const [key,[en,cn]] of Object.entries(houses))brand.add(new Option(`${cn} · ${en}`,key));
const supported=Object.keys(markets).filter(k=>k!=='cn'&&catalog.some(p=>!p.archived&&p.prices.some(q=>q[0]===k)));
for(const k of supported)where.add(new Option(markets[k][0],k));
where.onchange=()=>search(query.value,false);
brand.onchange=()=>{clearFacets();category='';search(query.value,false)};
query.addEventListener('compositionend',suggest);
query.addEventListener('click',()=>{if(suggestions.hidden)suggest()});
$('#search').addEventListener('focusout',e=>{
  if(e.relatedTarget&&(!e.currentTarget.contains(e.relatedTarget)||e.relatedTarget.matches('select')))suggestions.hidden=true;
});
query.oninput=e=>{if(!e.isComposing)suggest()};
query.onfocus=()=>{if(query.value!==term)suggest()};
query.onkeydown=e=>{if(e.isComposing)return;if(e.key==='Escape'){e.preventDefault();suggestions.hidden=true}if(e.key==='ArrowDown'&&!suggestions.hidden){e.preventDefault();suggestions.querySelector('button')?.focus()}};
$('#search').onsubmit=e=>{e.preventDefault();query.blur();search(query.value)};
$('#clear').onclick=()=>{search('');query.focus()};
let detailRevision=0,returnToSearch=false;
dialog.onclose=()=>{
  active=null;
  if(refreshPending||mine||receiptRevision!==detailRevision){refreshPending=false;render()}
  if(returnToSearch){
    query.focus({preventScroll:true});
    query.setSelectionRange(query.value.length,query.value.length);
    suggestions.hidden=true;returnToSearch=false;
  }
};
document.addEventListener('change',e=>{if(e.target.id==='deduct'){includeTax=e.target.checked;detail()}});
document.addEventListener('keydown',e=>{
  if(suggestions.hidden||!suggestions.contains(e.target))return;
  const buttons=[...suggestions.querySelectorAll('button')],n=buttons.indexOf(e.target);
  if(e.key==='Escape'){query.focus();suggestions.hidden=true}
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();
    (e.key==='ArrowUp'?buttons[n-1]||query:buttons[n+1]||buttons[0]).focus();
  }
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#query,#suggestions'))suggestions.hidden=true;
  if(e.target.tagName==='DIALOG'){
    const rect=e.target.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)e.target.close();
  }
  const button=e.target.closest('button');if(!button)return;
  const data=button.dataset;
  if(data.rank){
    brand.value=data.rank;
    if(bagType){
      const selected=facetItems.filter(p=>p.brand===brand.value&&accepts(p,bagType,collection,selectedYear));
      if(!selected.every(p=>p.menu.tags.includes(bagType)))bagType='';
    }
    update();
  }
  else if('global'in data){where.value='';where.onchange()}
  else if('home'in data)reset();
  else if('mine'in data)reset(true);
  else if('duty'in data){
    guide.close();
    if(dialog.open)dialog.close();
    where.value=category=brand.value='';clearFacets();search('免税店');
  }
  else if('search'in data){if(mine){category='';clearFacets()}search(data.search)}
  else if('type'in data&&category!==data.type){category=data.type;clearFacets();update(true)}
  else if('bag'in data)editFilters({kind:data.bag})
  else if('collection'in data)editFilters({series:data.collection})
  else if('close'in data)button.closest('dialog').close();
  else if(data.detail){if('suggest'in data)search(query.value);openItem(data.detail,'suggest'in data)}
  else if(data.variant)selectVariant(data.variant);
  else if('revert'in data){receiptRevision++;refundSlips.delete(active.id);detail();dialog.scrollTop=0}
  else if(data.like)toggleLike(data.like);
  else if('more'in data){limit+=24;render()}
  else if('guide'in data)explain();
  else if('refresh'in data)refresh(true);
  else if(data.channel){channel=data.channel;detail()}
  else if('erase'in data){visits=[];searches=[];write('visits',[]);write('queries',[]);render()}
});
window.addEventListener('popstate',()=>{
  for(const panel of [dialog,guide,filters])if(panel.open)panel.close();
  restore();
});
loading=true;restore();loading=false;refresh();
