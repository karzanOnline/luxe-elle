// 只追加已核实的记录，缺少的店、品牌或品类沿用最近一次有效数值。0 是明确零返点。
// 新世界、新罗、明洞乐天、蚕室乐天、现代。普通团号与官网直购是两种场景。
const rebateProfile = 'https://www.xiaohongshu.com/user/profile/5f61cf0c0000000001009fc6';
const rebateHistory = [
  {
    date: '2026-12-19', source: rebateProfile, title: '首尔 SG 点位 · 普通团号',
    // 表头写明满 2000 美元追加 0.5 个百分点。仅对已核实有返点的品类计算。
    extraFromUSD: 2000, extraPoints: 0.5,
    rates: {
      'cartier:腕表': {ssg:6.5, lotte:7, lotteWorld:7},
      'cartier:首饰': {ssg:6.5, lotte:7, lotteWorld:7},
      'chanel:包袋': {ssg:7.5, shilla:8, lotte:8, lotteWorld:8},
      'dior:包袋': {ssg:6.5, shilla:7, lotte:7, lotteWorld:0},
      'loewe:包袋': {shilla:19, lotte:17, lotteWorld:17, hyundai:20},
      'prada:包袋': {lotte:12, lotteWorld:12, hyundai:13},
      'moncler:羽绒服': {ssg:24.5, lotte:25, lotteWorld:25, hyundai:26},
      'lv:包袋': {ssg:0, shilla:0, lotte:0, lotteWorld:0, hyundai:0}
    }
  }
];
