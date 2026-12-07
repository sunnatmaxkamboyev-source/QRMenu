import osh from '../assets/images/osh.jpg'
import lagman from '../assets/images/lagman.jpg'
import shashlik from '../assets/images/shashlik.jpg'
import choy from '../assets/images/choy.jpg'

export const categories = [
  { id: 'all', name: 'Hammasi' },
  { id: 'taomlar', name: 'Taomlar' },
  { id: 'kabob', name: 'Kabob' },
  { id: 'ichimliklar', name: 'Ichimliklar' },
]

export const items = [
  { id: 1, name: 'Osh', category: 'taomlar', price: 45000, image: osh, desc: "Qo'y go'shti bilan, an'anaviy" },
  { id: 2, name: "Lag'mon", category: 'taomlar', price: 38000, image: lagman, desc: "Qo'lda cho'zilgan lag'mon" },
  { id: 3, name: 'Shashlik', category: 'kabob', price: 18000, image: shashlik, desc: "Ko'mirda pishirilgan" },
  { id: 4, name: 'Choy', category: 'ichimliklar', price: 8000, image: choy, desc: "Ko'k yoki qora choy" },
]