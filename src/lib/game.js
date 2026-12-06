// Kinh tế game & cây trồng.
export const CROPS = {
  carrot: { name: 'Cà rốt', en: 'carrot', seedPrice: 5, sellPrice: 15, color: '#f28c28' },
  tomato: { name: 'Cà chua', en: 'tomato', seedPrice: 8, sellPrice: 25, color: '#e5483b' },
  sunflower: { name: 'Hướng dương', en: 'sunflower', seedPrice: 12, sellPrice: 40, color: '#f6c234' },
};
export const STAGE_NAMES = ['Hạt', 'Mầm', 'Đang lớn', 'Thu hoạch'];

export const REWARDS = {
  listeningCorrect: 2, // nước
  listeningRetry: 1, // nước khi đúng ở lần thử 2
  shadowPass: 0.75, // ngưỡng thu hoạch
  shadowBonusGold: 3, // vàng thưởng khi >= 90%
  reflexTip: 5, // vàng tip khi trả lời đầy đủ
  questBonusGold: 30,
  questBonusSeeds: 2,
};
