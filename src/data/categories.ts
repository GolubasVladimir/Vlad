// Single source of truth for product categories
// Used by both admin dashboard and public site

// Category images - import all category images
import smartphonesImg from '@/assets/categories/smartphones.png';
import tabletsImg from '@/assets/categories/tablets.png';
import laptopsImg from '@/assets/categories/laptops.png';
import gamingConsolesImg from '@/assets/categories/gaming-consoles.png';
import headphonesImg from '@/assets/categories/headphones.png';
import camerasImg from '@/assets/categories/cameras.png';
import smartwatchesImg from '@/assets/categories/smartwatches.png';

export interface ProductCategory {
  id: string;
  name: string; // Internal English name for database
  label: string; // Romanian display label
  image: string;
}

export const productCategories: ProductCategory[] = [
  {
    id: 'smartphones',
    name: 'Smartphones',
    label: 'Telefoane',
    image: smartphonesImg,
  },
  {
    id: 'tablets',
    name: 'Tablets',
    label: 'Tablete',
    image: tabletsImg,
  },
  {
    id: 'laptops',
    name: 'Laptops',
    label: 'Laptopuri',
    image: laptopsImg,
  },
  {
    id: 'gaming-consoles',
    name: 'Gaming Consoles',
    label: 'Console de Jocuri',
    image: gamingConsolesImg,
  },
  {
    id: 'headphones',
    name: 'Headphones',
    label: 'Căști',
    image: headphonesImg,
  },
  {
    id: 'cameras',
    name: 'Cameras',
    label: 'Camere',
    image: camerasImg,
  },
  {
    id: 'smartwatches',
    name: 'Smartwatches',
    label: 'Ceasuri Inteligente',
    image: smartwatchesImg,
  },
];

// Helper to get category names for database queries
export const getCategoryNames = () => productCategories.map(c => c.name);

// Helper to get category by name
export const getCategoryByName = (name: string) => 
  productCategories.find(c => c.name === name);

// Helper to get category label by name
export const getCategoryLabel = (name: string) => {
  const category = productCategories.find(c => c.name === name);
  return category?.label || name;
};

// Map for quick label lookup
export const categoryLabels: Record<string, string> = Object.fromEntries(
  productCategories.map(c => [c.name, c.label])
);
