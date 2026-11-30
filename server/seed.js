const m = (id, name, price, veg, desc) => ({ id, name, price, veg, desc });
module.exports = {
  brands: [
    { id: 'behrouz', name: 'Behrouz Biryani', cuisine: 'Biryani, Mughlai', rating: 4.3, eta: 35, emoji: '🍛', color: '#7a1f3d',
      menu: [m('b1','Awadhi Murgh Biryani',389,false,'Slow-cooked dum biryani with tender chicken'),m('b2','Subz-e-Biryani',329,true,'Seasonal vegetables, saffron rice'),m('b3','Murgh Kebab Platter',299,false,'Charred tandoor kebabs'),m('b4','Boondi Raita',69,true,'Cooling yoghurt side')] },
    { id: 'faasos', name: 'Faasos Wraps & Rolls', cuisine: 'Wraps, Rolls', rating: 4.1, eta: 25, emoji: '🌯', color: '#d9591c',
      menu: [m('f1','Paneer Tikka Wrap',179,true,'Smoky paneer, mint chutney'),m('f2','Chicken Seekh Roll',199,false,'Minced chicken seekh in laccha paratha'),m('f3','Egg Double Roll',149,false,'Two eggs, onions, spices'),m('f4','Peri Peri Fries',99,true,'Crisp fries, peri peri dust')] },
    { id: 'oven', name: 'Oven Story Pizza', cuisine: 'Pizza, Italian', rating: 4.2, eta: 30, emoji: '🍕', color: '#b3261e',
      menu: [m('o1','Margherita',219,true,'Mozzarella, basil, house sauce'),m('o2','Peppy Paneer',289,true,'Paneer, capsicum, red paprika'),m('o3','Chicken Tikka Pizza',329,false,'Tikka chicken, onion, jalapeño'),m('o4','Garlic Bread',129,true,'Butter garlic, herbs')] },
    { id: 'sweet', name: 'Sweet Truth', cuisine: 'Desserts, Cakes', rating: 4.4, eta: 30, emoji: '🍰', color: '#6b3fa0',
      menu: [m('s1','Choco Lava Cake',109,true,'Molten centre, warm'),m('s2','Brownie Sizzler',199,true,'Brownie, ice cream, fudge'),m('s3','Rasmalai Tub',149,true,'Soft chhena in saffron milk')] },
    { id: 'bowl', name: 'Bowl Company', cuisine: 'Rice Bowls, Healthy', rating: 4.0, eta: 28, emoji: '🍚', color: '#2f6b4f',
      menu: [m('w1','Butter Chicken Rice Bowl',249,false,'Makhani gravy over steamed rice'),m('w2','Dal Makhani Bowl',199,true,'Slow-simmered black dal'),m('w3','Chole Rice Bowl',179,true,'Punjabi chole, jeera rice')] },
    { id: 'lunchbox', name: 'LunchBox Thali', cuisine: 'North Indian, Thali', rating: 4.1, eta: 32, emoji: '🍱', color: '#a8741a',
      menu: [m('l1','Veg Thali',229,true,'Dal, 2 sabzi, rice, 3 rotis, sweet'),m('l2','Chicken Thali',289,false,'Chicken curry, dal, rice, 3 rotis'),m('l3','Mini Meal Box',169,true,'Dal, sabzi, rice, 2 rotis')] }
  ]
};
