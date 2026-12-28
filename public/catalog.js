// Prices are snapshots of official listings. Each product must have a mainland quote.
const markets = {
  cn:['中国内地','CNY'], sy:['中国三亚','CNY'], hk:['中国香港','HKD'], mo:['中国澳门','MOP'],
  no:['挪威','NOK'], is:['冰岛','ISK'], fi:['芬兰','EUR'], es:['西班牙','EUR'],
  fr:['法国','EUR'], gb:['英国','GBP'], kr:['韩国','KRW'],
  jp:['日本','JPY'], th:['曼谷','THB'], my:['吉隆坡','MYR'], it:['意大利','EUR'],
  dk:['丹麦','DKK'], au:['澳大利亚','AUD'], nz:['新西兰','NZD'], ch:['瑞士','CHF']
};
const currencies = {
  CNY:['人民币','¥'], HKD:['港币','HK$'], USD:['美元','US$'], EUR:['欧元','€'],
  GBP:['英镑','£'], JPY:['日元','JP¥'], CHF:['瑞士法郎','CHF '], KRW:['韩元','₩'],
  MOP:['澳门元','MOP '], NOK:['挪威克朗','NOK '], ISK:['冰岛克朗','ISK '],
  THB:['泰铢','฿'], MYR:['林吉特','RM '], DKK:['丹麦克朗','DKK '],
  AUD:['澳元','AU$'], NZD:['新西兰元','NZ$']
};
const checkedAt = '2026-12-27';
const houses = {
  chanel:['Chanel','香奈儿','香奈爾 香奶奶 香家 香奈尔 小香'],
  dior:['Dior','迪奥','迪奧 ChristianDior'],
  vca:['Van Cleef & Arpels','梵克雅宝','vca 梵克雅寶 梵克雅保 VanCleefAndArpels'],
  cartier:['Cartier','卡地亚','卡地亞'],
  loewe:['Loewe','罗意威','罗威 羅意威'],
  lv:['Louis Vuitton','路易威登','lv 路易维登'],
  prada:['Prada','普拉达','普拉達'],
  miu:['Miu Miu','缪缪','miumiu 繆繆 miu'],
  moncler:['Moncler','盟可睐','蒙口 盟可莱'],
  hermes:['Hermès','爱马仕','hermes 愛馬仕 爱玛仕'],
  bulgari:['BVLGARI','宝格丽','bulgari bvlgari 寶格麗 宝格力'],
  buccellati:['Buccellati','布契拉提','布挈拉提 布契拉蒂 布切拉提'],
  chaumet:['Chaumet','尚美巴黎','尚美'],
  piaget:['Piaget','伯爵','伯爵表'],
  burberry:['Burberry','博柏利','巴宝莉 巴寶莉 巴宝利']
};
const shops = {
  sanya:['中免海南线上','CNY','www.cdfhnmall.com','m.cdfhnmall.com'],
  shilla:['新罗免税店','USD','www.shilladfs.com','m.shilladfs.com'],
  ssg:['新世界免税店','USD','www.ssgdfs.com'],
  lotte:['乐天免税店（明洞）','USD','www.lottedfs.com','eng.lottedfs.com'],
  lotteWorld:['乐天免税店（蚕室）','USD','www.lottedfs.com','eng.lottedfs.com'],
  hyundai:['现代免税店','USD','www.hddfs.com']
};
const domains = {
  hermes:['hermes.cn','hermes.com'], bulgari:['bulgari.cn','bulgari.com'],
  buccellati:['buccellati.com.cn','buccellati.com'], chaumet:['chaumet.com','chaumet.cn'],
  piaget:['piaget.cn','piaget.com'], burberry:['burberry.cn','burberry.com'],
  vca:['vancleefarpels.cn','vancleefarpels.com'], chanel:['chanel.cn','chanel.com'],
  cartier:['cartier.cn','cartier.com'],lv:['louisvuitton.cn','louisvuitton.com'],
  dior:['dior.cn','dior.com'], moncler:['moncler.cn','moncler.com'],
  prada:['prada.cn','prada.com'], miu:['miumiu.cn','miumiu.com'], loewe:['loewe.com.cn','loewe.com']
};
function alhambra(sku, prices) {
  const locales = {cn:'cn/zh',fr:'fr/fr',kr:'kr/ko',hk:'hk/zh',jp:'jp/ja',gb:'gb/en',ch:'ch/en'};
  const suffix = sku === 'VCARA45900' ? 'pendant' : 'bracelet-5-motifs';
  return Object.entries(prices).map(([key, value]) => [
    key, value, 'https://www.vancleefarpels.' + (key === 'cn' ? 'cn' : 'com') + '/' +
      locales[key] + '/collections/jewelry/alhambra/' + sku.toLowerCase() + '---vintage-alhambra-' + suffix + '.html'
  ]);
}


const featured = [
  {
    id: 'vca', brand: 'vca', type: '首饰', name: 'Vintage Alhambra 紫五花手链',
    sku: 'VCARD34700', spec: '18K 白金 · 玉髓 · 5 枚四叶草',
    aliases: '紫玉髓 淡紫色 紫色五花 紫5花 手串 四叶幸运系列 手鍊 手錬 五花手链 bracelet chalcedony',

    prices: alhambra('VCARD34700', {cn:48500, ch:5150, fr:6100, jp:1056000, hk:48400, kr:9850000, gb:5200})
  },
  {
    id: 'panthere', brand: 'cartier', type: '腕表', name: 'Panthère 猎豹腕表 · 小号',
    sku: 'W2PN0018', spec: '小号 · 18K 黄金与精钢',
    aliases: '手表 豹女 小猎豹 金色 间金 方表 石英 watch 小号',
    prices: [
      ['cn',74500,'https://www.cartier.cn/creation/W2PN0018'],
      ['kr',15500000,'https://www.cartier.com/ko-kr/시계/컬렉션/팬더-드-까르띠에/팬더-드-까르띠에-워치-CRW2PN0018.html']
    ]
  },
  {
    id: 'dior', brand: 'dior', type: '包袋', name: 'Lady Dior 迷你戴妃包 · 粉色',
    sku: 'M0505OUQA_M19N', spec: '浅粉色羊皮 · 可拆卸蝴蝶结',
    aliases: 'mini lady dior 迪奥戴妃包 小羊皮 链条包 迷你包 藤格纹 樱花粉 soupir pink 手袋',
    prices: [
      ['cn',42500,'https://www.dior.cn/zh_cn/fashion/products/M0505OUQA_M19N'],
      ['kr',7900000,'https://www.dior.com/ko_kr/fashion/products/M0505OUQA_M19N'],
      ['jp',860000,'https://www.dior.com/ja_jp/fashion/products/M0505OUQA_M19N'],
      ['fr',5000,'https://www.dior.com/fr_fr/fashion/products/M0505OUQA_M19N'],
      ['gb',4450,'https://www.dior.com/en_gb/fashion/products/M0505OUQA_M19N']
    ]
  },
  {
    id: 'love', brand: 'cartier', type: '首饰', name: 'LOVE 经典款黄金手镯',
    sku: 'B6067517', spec: '18K 黄金 · 经典款 · 17 号',
    aliases: 'love手环 手链 手鐲 螺丝钉 螺丝手镯 黄色金 爱之手镯 bracelet',
    prices: [
      ['cn',59500,'https://www.cartier.cn/creation/B6067517'],
      ['kr',12700000,'https://www.cartier.com/ko-kr/주얼리/브레이슬릿/love/love-브레이슬릿-클래식-모델-B6067517.html']
    ]
  },
  {
    id: 'cf', brand: 'chanel', type: '包袋', name: 'Classic Flap 经典口盖包 · 中号',
    sku: 'A01112-Y01295-94305', spec: '经典 11.12 手袋 · 黑色羊皮 · 金色金属',
    aliases: 'cf 1112 黑金 黑色 金扣 金链 菱格纹 小羊皮 链条包 单肩包 双盖 medium',
    prices: [
      ['cn',89700,'https://www.chanel.cn/cn/fashion/p/A01112Y0129594305/classic-11-12-handbag-lambskin-gold-tone-metal/'],
      ['fr',10500,'https://www.chanel.com/fr/mode/p/A01112Y0129594305/sac-classique-11-12-agneau-metal-dore/'],
      ['us',11700,'https://www.chanel.com/us/fashion/p/A01112Y0129594305/classic-11-12-handbag-lambskin-gold-tone-metal/'],
      ['kr',18800000,'https://www.chanel.com/kr/fashion/p/A01112Y0129594305/classic-11-12-handbag-lambskin-gold-tone-metal/'],
      ['jp',2006400,'https://www.chanel.com/jp/fashion/p/A01112Y0129594305/classic-11-12-handbag-lambskin-gold-tone-metal/'],
      ['gb',9090,'https://www.chanel.com/gb/fashion/p/A01112Y0129594305/classic-11-12-handbag-lambskin/']
    ]
  },
  {
    id: 'speedy', brand: 'lv', type: '包袋', name: 'Nano Speedy 迷你枕头包',
    sku: 'M81085', spec: '老花帆布 · 16 × 10 × 7.5 cm',
    aliases: '老花 nano speedy 迷你包 mini 小枕头 手提包 斜挎包 手袋',
    prices: [
      ['cn',15000,'https://www.louisvuitton.cn/zhs-cn/products/nano-speedy-monogram-nvprod3430078v/M81085'],
      ['fr',1650,'https://fr.louisvuitton.com/fra-fr/produits/sac-nano-speedy-monogram-nvprod3430078v/M81085'],
      ['kr',2870000,'https://kr.louisvuitton.com/kor-kr/products/nano-speedy-monogram-nvprod3430078v/M81085'],
      ['jp',299200,'https://jp.louisvuitton.com/jpn-jp/products/nano-speedy-monogram-nvprod3430078v/M81085'],
      ['gb',1450,'https://uk.louisvuitton.com/eng-gb/products/nano-speedy-nvprod3430078v/M81085']
    ]
  },
  {
    id: 'carnelian', brand: 'vca', type: '首饰', name: 'Vintage Alhambra 红五花手链',
    sku: 'VCARD35500', spec: '18K 黄金 · 红玉髓 · 5 枚四叶草',
    aliases: '红色五花 红5花 五花手链 四叶幸运 红花 bracelet carnelian',
    prices: alhambra('VCARD35500',{cn:43800,fr:5500,jp:946000,ch:4650,gb:4700,hk:43600,kr:8900000})
  },
  {
    id: 'premiere', brand: 'chanel', type: '腕表', name: 'Première 经典链条腕表',
    sku: 'H7022', spec: '黑色漆面表盘 · 金色精钢 · 皮穿链',
    aliases: '手表 黑金 链条表 香奈儿首映表 首映系列 黑色 金色 watch',
    prices: [
      ['cn',44800,'https://www.chanel.cn/cn/watches/p/H7022/premiere-iconic-chain-watch/'],
      ['fr',5250,'https://www.chanel.com/fr/horlogerie/p/H7022/montre-premiere-chaine-iconique/'],
      ['gb',4520,'https://www.chanel.com/gb/watches/p/H7022/premiere-iconic-chain-watch/'],
      ['kr',8910000,'https://www.chanel.com/kr/watches/p/H7022/premiere-iconic-chain-watch/'],
      ['jp',918500,'https://www.chanel.com/jp/watches/p/H7022/premiere-iconic-chain-watch/']
    ]
  },
  {
    id: 'pearl', brand: 'vca', type: '首饰', name: 'Vintage Alhambra 白五花手链',
    sku: 'VCARA41800', spec: '18K 黄金 · 白色珍珠母贝 · 5 枚四叶草',
    aliases: '白贝母 白花 白色五花 白5花 四叶幸运 五花手链 bracelet',
    prices: alhambra('VCARA41800',{cn:41800,ch:4450,fr:5250,jp:902000,hk:41600,gb:4500,kr:8500000})
  },
  {
    id: 'pendant', brand: 'vca', type: '首饰', name: 'Vintage Alhambra 白贝母项链',
    sku: 'VCARA45900', spec: '18K 黄金 · 白色珍珠母贝 · 单枚四叶草',
    aliases: '白花 吊坠 四叶幸运 单花 小白花 pendant necklace',
    prices: alhambra('VCARA45900',{cn:24600,ch:2690,fr:3200,jp:539000,hk:24500,kr:5050000,gb:2720})
  }
];

const chineseNames = {
  vca:'四叶幸运系列 · 紫五花手链', panthere:'猎豹腕表 · 小号', dior:'迷你戴妃包 · 粉色',
  love:'经典款黄金手镯', cf:'经典口盖包 · 中号', speedy:'迷你枕头包',
  carnelian:'四叶幸运系列 · 红五花手链', premiere:'首映系列经典链条腕表',
  pearl:'四叶幸运系列 · 白五花手链', pendant:'四叶幸运系列 · 白贝母项链'
};

function officialPrice(brand,[market,price,link,shop]) {
  if (!Object.hasOwn(markets,market) || !Number.isFinite(price) || price<=0) return false;
  let url;
  try {url=new URL(link)} catch {return false}
  if(url.protocol!=='https:'||url.username||url.password||url.port) return false;
  if(/%3cmarket%3e|%7bmarket%7d/i.test(url.pathname))return false;
  if(market==='sy'||shop==='sanya')return market==='sy'&&shop==='sanya'&&shops.sanya.slice(2).includes(url.hostname);
  if(shop) return market==='kr' && shops[shop]?.slice(2).includes(url.hostname);
  if(brand==='buccellati'){
    const language=url.pathname.split('/')[1];
    return /^[a-z]{2}_[a-z]{2}$/.test(language)&&language.endsWith('_'+market)&&
      url.hostname===(market==='cn'?'www.buccellati.com.cn':'www.buccellati.com');
  }
  return domains[brand]?.some(base=>url.hostname===base || url.hostname.endsWith('.'+base));
}

const catalog = [];
const bySku = new Map();
const codeKey = code => code.toUpperCase().replace(/[^A-Z0-9]/g,'');
function sameReference(item,quote){
  return officialPrice(item.brand,quote)&&(item.brand!=='buccellati'||
    new URL(quote[2]).pathname.toLowerCase().endsWith('-'+item.sku.toLowerCase()+'.html'));
}
function register(item) {
  if(!Object.hasOwn(houses,item.brand) || !item.name || !item.sku) return;
  if(['lv','dior'].includes(item.brand)&&item.type==='首饰')return;
  const types=item.brand==='moncler'?['羽绒服']:item.brand==='burberry'?['包袋','围巾','成衣']:['首饰','包袋','腕表','围巾'];
  if(['miu','chanel','lv'].includes(item.brand))types.push('鞋履');
  if(item.brand==='miu')types.push('发夹');
  if(!types.includes(item.type)||(item.brand==='lv'&&/MON MONOGRAM/i.test(item.name)))return;
  if(item.type==='包袋'&&/卡片?夹$/.test(item.name))return;
  if(item.type==='围巾'){
    const desc=[item.name,item.spec,item.prices[0][2]].join(' ');
    if(!/围巾|围脖/.test(item.name)||/围巾(?:夹扣|夹|环|扣|圈)|方形围巾|三角形围巾|丝巾|领巾|方巾|Mitzah|Twilly|方饰巾|披肩/i.test(desc))return;
    if(!/绒|羊毛|羊驼|马海毛|wool|cashmere/i.test(desc)&&/真丝|丝质|蚕丝|丝绸|斜纹|silk|twill/i.test(desc))return;
  }
  const key=item.brand+'-'+codeKey(item.sku);
  const ok=item.prices.filter(row=>sameReference(item,row));
  if(!ok.some(row=>row[0]==='cn')) return;
  if(item.brand==='chanel'&&item.type==='首饰'){
    const link=ok.find(row=>row[0]==='cn')[2];
    if(!/coco[ -]*crush/i.test(item.name+' '+link))return;
    // Some of the original listings used the metal description as the title.
    if(!/coco[ -]*crush/i.test(item.name)){
      item.spec=item.name;
      item.name='COCO CRUSH'+(link.includes('bracelet')?'手镯':'项链');
    }else item.name=item.name.replace(/coco[ -]*crush/i,'COCO CRUSH');
  }
  let row=bySku.get(key);
  if(!row){
    row={...item,id:item.id || key,zh:chineseNames[item.id] || item.name,aliases:item.aliases||'',prices:[]};
    catalog.push(row);
    bySku.set(key,row);
  }
  if(item.brand==='lv'&&item.spec&&item.spec!==row.spec){
    row.spec=item.spec;
  }
  for (const q of ok) if(!row.prices.some(r=>r[0]===q[0]&&r[3]===q[3])) row.prices.push(q);
}
for (const f of featured) register(f);
for (const [brand,type,sku,name,spec,image,link,price] of inventory) {
  const prices=[['cn',price,link]];
  const local=regionalPrices[brand+'-'+codeKey(sku)]||{};
  for(const [region,pair] of Object.entries(local)){
    if(!markets[region])continue;
    const [price,url]=Array.isArray(pair)?pair:[pair,link.replace('vancleefarpels.cn/cn/zh/', 'vancleefarpels.com/'+regions[region]+'/')];
    prices.push([region,price,url]);
  }
  register({brand,type,sku,name,spec,image,prices});
}
for (const [key, rows] of Object.entries(regionalPrices)) {
  const item=bySku.get(key);
  if(!item)continue;
  for(const [region,pair] of Object.entries(rows)) {
    if(!Array.isArray(pair)||item.prices.some(p=>p[0]===region))continue;
    const quote=[region,...pair];
    if(sameReference(item,quote)) item.prices.push(quote);
  }
}

// The importer builds its reference index from the base catalogue alone.
if(typeof catalogueUpdates!=='undefined'){
  const [rows,offers,dutyFree]=catalogueUpdates;
  for(const [brand,type,sku,name,spec,image,link,price] of rows){
    register({brand,type,sku,name,spec,image,prices:[['cn',price,link]]});
  }
  function applyQuote(key,quote){
    const item=bySku.get(key);
    if(!item || quote[0]==='cn' || !sameReference(item,quote))return;
    const i=item.prices.findIndex(q=>q[0]===quote[0]&&q[3]===quote[3]);
    if(i<0)item.prices.push(quote);
    else item.prices[i]=quote;
  }
  for(const [key,prices] of Object.entries(offers)){
    for(const [code,pair] of Object.entries(prices))applyQuote(key,[code,...pair]);
  }
  for(const [key,quote] of dutyFree)applyQuote(key,quote);
  for(const [key,year] of Object.entries(catalogueUpdates[3]||{})){
    if(bySku.has(key))bySku.get(key).year=year;
  }
}
