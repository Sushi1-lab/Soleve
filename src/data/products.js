export const products = [
  {
    id: 1,
    name: "Deuces",
    category: "Stitch",
    price: 199,
    color: "White",
    image: "/images/Products/Deuces-Soleve.jpg",
    description:
      "A playful expression of individuality, combining everyday comfort with modern aesthetics.",
    stock: 50,
  },
  {
    id: 2,
    name: "Panda",
    category: "Stitch",
    price: 199,
    color: "White",
    image: "/images/Products/Panda-Soleve.jpg",
    description:
      "A playful yet minimalist design made to complement your everyday style.",
    stock: 50,
  },
  {
    id: 3,
    name: "Panther",
    category: "Stitch",
    price: 199,
    color: "Black",
    image: "/images/Products/Panther-Soleve.jpg",
    description:
      "A bold and timeless design that brings together comfort, confidence, and individuality.",
    stock: 50,
  },
];

export const formatPrice = (price) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(price);