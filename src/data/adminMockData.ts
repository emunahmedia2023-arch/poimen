export type AdminBook = {
  id: string;
  title: string;
  isbn: string;
  author: string;
  publisher: string;
  category: string;
  language: string;
  price: string;
  status: "Draft" | "Published";
  featured: boolean;
  downloads: number;
  loves: number;
  comments: number;
};

export const adminBooks: AdminBook[] = [
  {
    id: "b1",
    title: "Foundations of Christian Leadership",
    isbn: "978-000-001",
    author: "Poimen Ministry",
    publisher: "Poimen Publications",
    category: "Leadership",
    language: "English",
    price: "Free",
    status: "Published",
    featured: true,
    downloads: 1420,
    loves: 248,
    comments: 36,
  },
  {
    id: "b2",
    title: "Discipleship for Everyday Believers",
    isbn: "978-000-002",
    author: "Poimen Ministry",
    publisher: "Poimen Publications",
    category: "Discipleship",
    language: "Amharic",
    price: "250 ETB",
    status: "Published",
    featured: true,
    downloads: 804,
    loves: 189,
    comments: 22,
  },
];

export const adminOrders = [
  {
    id: "o1",
    customer: "Abel Tesfaye",
    book: "Discipleship for Everyday Believers",
    amount: "250 ETB",
    status: "Pending",
    date: "May 5, 2026",
  },
  {
    id: "o2",
    customer: "Martha Daniel",
    book: "Faith, Work, and Purpose",
    amount: "300 ETB",
    status: "Approved",
    date: "May 4, 2026",
  },
];

export const adminUsers = [
  {
    id: "u1",
    name: "Abel Tesfaye",
    email: "abel@example.com",
    phone: "+251900000001",
    books: 2,
    role: "User",
  },
  {
    id: "u2",
    name: "Martha Daniel",
    email: "martha@example.com",
    phone: "+251900000002",
    books: 1,
    role: "User",
  },
];

export const adminComments = [
  {
    id: "c1",
    user: "Abel Tesfaye",
    target: "Foundations of Christian Leadership",
    type: "Book",
    comment: "This book helped me understand leadership in a biblical way.",
    date: "May 5, 2026",
  },
  {
    id: "c2",
    user: "Martha Daniel",
    target: "Teaching and training session",
    type: "Gallery",
    comment: "Beautiful ministry work. May God bless this.",
    date: "May 4, 2026",
  },
];