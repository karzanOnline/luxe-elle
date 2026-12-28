'use strict';
// 主类顺序、品类及系列分开配置。页面只展开能在当前商品中核对到的选项。
const departments={
  chanel:['包袋','鞋履','围巾','首饰','腕表'],dior:['包袋','围巾','腕表'],
  vca:['首饰','腕表'],cartier:['首饰','腕表','包袋'],loewe:['包袋','围巾','首饰'],
  lv:['包袋','鞋履','围巾','腕表'],prada:['包袋','围巾','首饰'],miu:['包袋','鞋履','发夹','首饰','围巾'],
  moncler:['羽绒服'],hermes:['包袋','围巾','首饰','腕表'],bulgari:['首饰','腕表','包袋'],
  buccellati:['首饰','腕表'],chaumet:['首饰','腕表'],piaget:['腕表','首饰'],burberry:['成衣','包袋','围巾']
};
const brandLabels={
  chanel:{包袋:'手袋',首饰:'珠宝'},dior:{包袋:'手袋'},vca:{首饰:'珠宝'},
  cartier:{首饰:'珠宝'},hermes:{包袋:'包袋与小皮具'},lv:{包袋:'手袋与旅行袋'},
  chaumet:{首饰:'珠宝'},bulgari:{首饰:'珠宝'},piaget:{首饰:'珠宝'},
  buccellati:{首饰:'珠宝首饰'},miu:{发夹:'发饰 · 发夹'},burberry:{成衣:'服装'}
};
const departmentLabel=(b,t)=>brandLabels[b]?.[t]||t;
const designs={
  chanel:{
    首饰:['COCO CRUSH'],
    腕表:['J12','Première',['COCO GAME',/coco game/i],['BOY·FRIEND',/boy.friend/i],'Code Coco',['Monsieur de CHANEL',/monsieur/i]],
    包袋:[['经典 11.12',/经典.*(?:口盖|11\.12)|classic flap|classic 11 12/i],'2.55','CHANEL 19','CHANEL 22','CHANEL 25','BOY CHANEL',['Gabrielle',/gabrielle|流浪包/i]]
  },
  dior:{包袋:[['Lady Dior',/lady dior|戴妃/i],'Lady D-Joy','Dior Toujours','Dior Bobby','Dior Caro',['Dior Book Tote',/book tote/i],['Saddle',/saddle|马鞍/i],'Dior Groove','Dioramour','Diorstar','Dior Jolie','Dior Rider'],腕表:[['La D de Dior',/d de dior/i],'D My Dior','Chiffre Rouge','Dior Grand Bal','Dior VIII']},
  vca:{首饰:['Alhambra','Perlée','Frivole','Lucky Spring','Fleurette','Rose de Noël','Two Butterfly','Cosmos','Fauna','Magic Alhambra','Vintage Alhambra','Sweet Alhambra','Zodiaque','Fleurs d’Hawaï','Lotus','Bouton d’or'],腕表:['Alhambra','Perlée','Pierre Arpels','Cadenas','Lady Arpels','Charms','Ludo','Sweet Alhambra']},
  cartier:{首饰:[['LOVE',/\blove\b/i],'Juste un Clou','Trinity','Clash de Cartier','Panthère de Cartier','Cartier d’Amour','Santos de Cartier','Écrou de Cartier','Cactus de Cartier'],腕表:['Tank',['Panthère de Cartier',/panthere|猎豹/i],'Santos','Ballon Bleu de Cartier','Baignoire','Pasha de Cartier','Ronde','Coussin de Cartier','Tortue'],包袋:['Panthère','C de Cartier','Must','Losange','Double C']},
  loewe:{包袋:['Puzzle','Flamenco','Amazona','Hammock','Pebble','Squeeze','Madrid','Gate','Paseo','Ola','Basket'],首饰:['Anagram','Pebble','Bombe','Twist']},
  lv:{包袋:['Speedy','Neverfull','Alma','Capucines','Noé','Keepall','OnTheGo','Diane','Pochette Métis','Twist','CarryAll','Loop','Side Trunk','Coussin','Low Key','Dauphine','Néonoé','Soft Trunk','Nice'],鞋履:['LV Trainer','LV Sneakerina','Run Away','LV Skate','LV Archlight','LV Isola','LV Oxford','LV Checker','LV Beaubourg'],腕表:['Tambour','Escale','Spin Time','Color Blossom','Voyager'],围巾:['Reykjavik','Logomania','Iconogram','Monogram']},
  prada:{包袋:['Prada Galleria','Prada Re-Edition','Prada Cleo','Prada Buckle','Prada Bonnie','Prada Arqué','Prada Aimée','Prada Evasion','Prada Explore','Prada Symbole','Prada Panier','Prada Paradigme'],首饰:['Eternal Gold','Prada Symbole','Prada Eternal']},
  miu:{包袋:['Wander','Arcadie','Aventure','Beau','Ivy','Penny','Pocket','Joie','Miu Miu Club','Miu Miu Bloom'],鞋履:['New Balance','Miu Miu Gymnasium','Plume','Ruches','Miu Miu x Church’s']},
  moncler:{羽绒服:['Maya','Bady','Montbeliard','Hanoverian','Cardere','Moka','Aphroti','Hirma','Armoniques','Reflexelle','Moncler Grenoble','Moncler + Rick Owens']},
  hermes:{包袋:['Picotin','Lindy','Bolide','Evelyne','Herbag','Garden Party','In-The-Loop','Constance','Kelly','Roulis','Silky','Pursangle','Bolide 1923','Sac à dépêches'],首饰:['Chaîne d’Ancre','Clic H','Olympe','Kelly','Farandole','Ex-Libris','Chaine d’Ancre Enchaînée','Collier de Chien','Mini Maillon','H Equipe','Glenan','Hapi'],腕表:['Heure H','Arceau','Cape Cod','Nantucket','Hermès H08','Hermès Cut','Slim d’Hermès','Kelly']},
  bulgari:{首饰:['Serpenti','B.zero1','Divas’ Dream','Bvlgari Bvlgari','Fiorever','Save the Children','Bvlgari Cabochon','Bvlgari Tubogas','Corona','Parentesi'],腕表:['Serpenti','Octo','Bvlgari Bvlgari','Divas’ Dream','Lvcea','Bvlgari Aluminium'],包袋:['Serpenti Forever','Serpenti Baia','Serpenti Cabochon','Serpenti Cuore','Serpenti Ellipse','Bvlgari Bvlgari']},
  buccellati:{首饰:['Macri','Opera','Hawaii','Blossoms','Ramage','Rombi','Étoilée','Torsadé','Daphne','Crepe de Chine','Raso','Tulle'],腕表:['Macri','Tulle']},
  chaumet:{首饰:['Joséphine','Liens',['Bee de Chaumet',/bee de chaumet|蜂格|bee my love/i],'Hortensia','Laurier','L’Épi de Blé','Torsade','Jardins','Les Éternelles'],腕表:['Joséphine','Hortensia','Liens','L’Épi de Blé']},
  piaget:{腕表:['Piaget Polo','Altiplano','Limelight Gala','Possession','Piaget Sunlight','Piaget Andy Warhol','Sixtie','Piaget 9P','Piaget 900P','Piaget 900D'],首饰:['Possession','Piaget Sunlight','Piaget Rose','Piaget Polo','Limelight','Piaget Heart']},
  burberry:{成衣:[['Heritage Trench',/heritage.*trench/i],['Chelsea 切尔西',/chelsea|切尔西/i],['Kensington 肯辛顿',/kensington|肯辛顿/i],['Camden 卡姆登',/camden|卡姆登/i],['Waterloo 滑铁卢',/waterloo|滑铁卢/i]],包袋:['Knight','Rocking Horse','Highlands','Peg','Horseshoe','Shield','B Clip','Banner','EKD']}
};
const jewelryTypes={
  戒指:/戒指|指环|婚戒|对戒|ring\b|eternelle/i,
  手链及手镯:/手链|手镯|手环|手绳|手串|腕带|bracelet|bangle|cuff\b/i,
  耳环:/耳环|耳钉|耳夹|耳饰|耳扣|耳坠|耳骨|earring|earclip|ear cuff/i,
  项链:/项链|颈链|项圈|长链|necklace|choker/i,吊坠:/吊坠|吊饰|pendant/i,胸针:/胸针|胸花|胸饰|brooch|clip\b/i
};
const jewels=['戒指','手链及手镯','耳环','项链','吊坠','胸针'];
const jewelsByBrand={
  chanel:['戒指','手链及手镯','耳环','项链','胸针'],vca:['项链','吊坠','手链及手镯','耳环','戒指','胸针'],
  cartier:['手链及手镯','戒指','项链','耳环','胸针'],buccellati:['戒指','耳环','项链','吊坠','手链及手镯','胸针'],
  bulgari:['戒指','项链','手链及手镯','耳环'],piaget:['戒指','项链','手链及手镯','耳环','吊坠']
};
const shapes={
  chanel:['口盖包','随身包','购物包','双肩包','晚宴包','迷你包','水桶包','手提包','肩背包'],
  dior:['手提包','肩背包','斜挎包','托特包','迷你包','双肩包','旅行包','手拿包','腰包'],
  lv:['手提包','肩背包','斜挎包','托特包','迷你包','双肩包','旅行包','护照包','水桶包','手拿包','公文包','腰包'],
  loewe:['手提包','肩背包','斜挎包','托特包','迷你包','篮子包','手拿包','双肩包','旅行包'],
  prada:['手提包','肩背包','迷你包','购物包','斜挎包','水桶包','双肩包','旅行包','手拿包','腰包','公文包'],
  miu:['手提包','肩背包','斜挎包','购物包','迷你包','水桶包','双肩包','手拿包'],
  cartier:['手提包','肩背包','斜挎包','手拿包','迷你包','公文包'],
  hermes:['手提包','肩背包','斜挎包','手拿包','旅行包','护照包','双肩包','公文包','托特包','腰包'],
  bulgari:['肩背包','斜挎包','手提包','迷你包','托特包','手拿包','双肩包'],
  burberry:['托特包','肩背包','斜挎包','双肩包','旅行包','手提包','腰包','公文包','迷你包','水桶包']
};
const fashionTypes={
  羽绒服:{短款羽绒服:/短款|short.down/i,长款羽绒服:/长款|long.down/i,羽绒马甲:/马甲|背心|gilet|vest/i,轻薄羽绒服:/轻薄|轻盈|lightweight/i},
  成衣:{风衣:/风衣|trench/i,大衣:/大衣|overcoat/i,夹克:/夹克|jacket/i,羽绒服:/羽绒|down.jacket/i,针织衫:/针织|毛衣|羊绒衫|开衫|毛衫|sweater/i,卫衣:/卫衣|连帽衫|sweatshirt|hoodie/i,衬衫:/衬衫|衬衣|女衫|blouse/i,'T 恤与 Polo 衫':/T ?恤|polo/i,连衣裙:/连衣裙|dress/i,半裙:/半裙|半身裙|skirt/i,裤装:/裤|trouser/i,泳装:/泳装|泳裤|泳衣|比基尼|bikini/i},
  发夹:{发卡:/发卡|barrette/i,发夹:/发夹|hair.clip/i}
};
const foldedName=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^\da-z\u3400-\u9fff]/g,'');
const seriesTests=Object.fromEntries(Object.entries(designs).map(([b,o])=>[b,Object.fromEntries(Object.entries(o).map(([t,names])=>[t,names.map(x=>typeof x==='string'?[x,foldedName(x)]:x)]))]));
function classify(p){
  const {type,brand,name}=p;
  const path=p.prices[0][2].split('/').slice(-2).join(' ').replaceAll('-',' ');
  const text=(name+' '+path).normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
  const key=foldedName(text).replaceAll('伯爵','');
  const series=(seriesTests[brand]?.[type]||[]).filter(([label,match])=>{
    if(label==='Tulle'&&/opera/i.test(text))return false;
    if(label==='Noé'&&/neonoe/i.test(text))return false;
    if(label==='LOVE')return /^love/i.test(name)||match.test(text);
    if(label==='2.55')return /2[. ]55/.test(text);
    return typeof match==='string'?key.includes(match):match.test(text);
  }).map(([s])=>s);
  let tags=[];
  if(type==='包袋'){
    const extra={随身包:/随身包|hobo/i,篮子包:/篮子包|篮筐|篮包|basket/i,购物包:/购物包|购物袋|托特|tote|shopper|shopping bag/i,晚宴包:/晚宴|evening bag/i};
    tags=(shapes[brand]||[]).filter(k=>p.bagTags.includes(k)||extra[k]?.test(text));
    if(p.bagTags.includes('护照包')&&!tags.includes('护照包'))tags.push('护照包');
  }else if(type==='鞋履')tags=p.subtypes.filter(t=>!t.startsWith('其他'));
  else if(type==='首饰'){
    const byRef={BRA:'手链及手镯',RIN:'戒指',ETE:'戒指',NEC:'项链',PEN:'吊坠',EAR:'耳环',BRO:'胸针'};
    const ref=brand==='buccellati'&&byRef[p.sku.slice(3,6)];
    tags=ref?[ref]:(jewelsByBrand[brand]||jewels).filter(k=>jewelryTypes[k].test(text));
    if(!tags.length&&/吊坠|pendant/i.test(text))tags=['项链'];
    if(tags.includes('耳环'))tags=['耳环'];
  }else if(fashionTypes[type])tags=Object.entries(fashionTypes[type]).filter(([,rule])=>rule.test(text)).map(([k])=>k);
  return {tags,series};
}
function rankedDestination(items,region,rates,slips){
  const brands=new Map();
  for(const p of items){
    if(p.archived||!p.prices.some(q=>q[0]===region))continue;
    const {mainland,local}=compare(p,rates,'all',true,slips?.get(p.id),region);
    if(!local||!mainland)continue;
    const save=mainland.cny-local.cny;
    if(Math.round(save)<=0)continue;
    if(!brands.has(p.brand))brands.set(p.brand,{brand:p.brand,best:0,rows:[]});
    const b=brands.get(p.brand);
    b.best=Math.max(b.best,save);
    b.rows.push({p,mainland,local,save});
  }
  for(const b of brands.values())b.rows.sort((a,z)=>z.save-a.save||a.p.sku.localeCompare(z.p.sku));
  return Array.from(brands.values()).sort((a,z)=>z.best-a.best||a.brand.localeCompare(z.brand));
}
function topStyles(rows,accept=()=>true){
  const seen=new Set(),top=[];
  for(const row of rows){
    if(!accept(row.p)||seen.has(row.p.styleKey))continue;
    seen.add(row.p.styleKey);top.push(row);
    if(top.length===50)break;
  }
  return top;
}
