/*
  TREDI GRACE - PRODUCT LIST
  This is the only file you need to edit to change the shop.

  To set a price:    change  price: null  to a number, for example  price: 1500
  To add a product:  copy one block { ... }, paste it below, and change the text.
                     Put its picture in the "images" folder.
  To hide a product: delete its block.
*/
window.TREDI_SHOP = {
  currency: 'Birr',
  phone: '0959603737',
  instagram: 'tredi_graceofficial',

  products: [
    {
      id: 'tune-780nc',
      name: 'Tune 780NC',
      type: 'Noise cancelling headphones',
      image: 'images/tune-780nc.webp',
      price: null,
      details: ['Over-ear, wireless', 'Adaptive noise cancelling', 'Spatial sound', 'Bluetooth'],
      colors: []
    },
    {
      id: 'boomsbox-3',
      name: 'Boomsbox 3',
      type: 'Wireless speaker',
      image: 'images/boomsbox-3.webp',
      price: null,
      details: ['Portable, with carry handle', 'Bluetooth', 'Black fabric finish'],
      colors: []
    },
    {
      id: 'airpods-pro',
      name: 'AirPods Pro',
      type: 'Wireless earbuds',
      image: 'images/airpods-pro.webp',
      price: null,
      details: ['In-ear, with soft tips', 'Charging case', 'White'],
      colors: []
    },
    {
      id: 'hiven-earphone',
      name: 'HiVEN Earphone',
      type: 'Wireless earbuds, model I-03',
      image: 'images/hiven-earphone.webp',
      price: null,
      details: ['Bluetooth 5.1', 'Charging case', 'Black or white'],
      colors: ['Black', 'White']
    },
    {
      id: 'galaxy-charger',
      name: 'Galaxy S25+ Charger',
      type: 'Travel adapter and cable',
      image: 'images/galaxy-charger.webp',
      price: null,
      details: ['20W fast charge', 'USB Type-C to A cable included', 'Black'],
      colors: []
    }
  ]
};
