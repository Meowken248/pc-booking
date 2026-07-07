import pc1 from '../assets/img/pc-cut/pc1.png'
import pc2 from '../assets/img/pc-cut/pc2.png'
import pc3 from '../assets/img/pc-cut/pc3.png'
import pc4 from '../assets/img/pc-cut/pc4.png'
import pc5 from '../assets/img/pc-cut/pc5.png'
import type { PC } from '../types/pc'

export const pcs: PC[] = [
  { id: 'pc-01', name: 'Máy 01', cpu: 'i7-13700K', ram: '32GB', gpu: 'RTX 4070', pricePerHour: 1.2, image: pc1 },
  { id: 'pc-02', name: 'Máy 02', cpu: 'i9-13900K', ram: '32GB', gpu: 'RTX 4070', pricePerHour: 1.5, image: pc2 },
  { id: 'pc-03', name: 'Máy 03', cpu: 'R9 7950X', ram: '32GB', gpu: 'RTX 4090', pricePerHour: 1.8, image: pc3 },
  { id: 'pc-04', name: 'Máy 04', cpu: 'R9 7950X', ram: '64GB', gpu: 'RTX 4090', pricePerHour: 0.9, image: pc4 },
  { id: 'pc-05', name: 'Máy 05', cpu: 'i5-12400F', ram: '16GB', gpu: 'RTX 3060', pricePerHour: 0.8, image: pc5 },
]
