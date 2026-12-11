import rice from '../assets/rice.jpg'; 
import hero from '../assets/hero.png';
import dal from '../assets/dal.jpg';

const products = [
  {
    id: 1,
    name: 'Basmati Rice',
    price: 200,
    image: rice,
    inStock: true,
     discount: 15,
  },
  {
    id: 2,
    name: 'Cooking Oil',
    price: 150,
    image: 'https://placehold.co/300x220?text=Cookingt+Oil',
    inStock: false,
  },
  {
    id: 3,
    name: 'Wheat Atta',
    price: 250,
    image:hero ,
    inStock: true,
  },
  {
    id: 4,
    name: 'Toor Dal',
    price: 110,
    image: dal,
    inStock: true,
  },
 {
    id: 6,
    name: 'Sugar',
    price: 250,
    image: 'https://placehold.co/300x220?text=Sugar',
    inStock: true,
  },
]
// console.log('Products loaded:', products)
// console.log('Data file product count:', products.length)


export default products
