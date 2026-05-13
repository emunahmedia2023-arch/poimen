export type Book = {
  id: string;
  title: string;
  subtitle: string;
  isbn: string;
  author: string;
  publisher: string;
  category: string;
  language: string;
  description: string;
  price: string;
  isFree: boolean;
  cover: string;
  publicationYear: string;
  loves: number;
  downloads: number;
  comments: number;
  samplePages: string[];
};

export const heroSlides = [
  {
    eyebrow: "Poimen Ministry",
    title: "Equipping believers through books, teaching, and ministry resources.",
    description:
      "A Christian library and book platform created to strengthen discipleship, leadership, family life, and biblical understanding.",
    image:
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1600&q=80",
  },
  {
    eyebrow: "Books for the Church",
    title: "Read, grow, and serve with faithful resources.",
    description:
      "Discover Christian books, ministry tools, teaching materials, and practical resources for everyday faith.",
    image:
      "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1600&q=80",
  },
  {
    eyebrow: "Ministry in Action",
    title: "See what God is doing through teaching, outreach, and training.",
    description:
      "Poimen is not only a store. It is a place to share ministry work, testimonies, updates, and impact.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80",
  },
];

export const featuredBooks: Book[] = [
  {
    id: "1",
    title: "Foundations of Christian Leadership",
    subtitle: "Biblical principles for serving with humility and courage",
    isbn: "978-000-001",
    author: "Poimen Ministry",
    publisher: "Poimen Publications",
    category: "Leadership",
    language: "English",
    description:
      "A practical Christian leadership book designed for church servants, ministry leaders, youth leaders, and believers who want to lead with biblical character, humility, courage, and faithfulness.",
    price: "Free",
    isFree: true,
    cover:
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80",
    publicationYear: "2026",
    loves: 248,
    downloads: 1420,
    comments: 36,
    samplePages: [
      "Christian leadership begins with surrender before it becomes service.",
      "A leader in the Church is not called to control people, but to shepherd them with truth and love.",
      "Faithful service is measured not only by visible success, but by obedience to Christ.",
    ],
  },
  {
    id: "2",
    title: "Discipleship for Everyday Believers",
    subtitle: "Following Jesus in ordinary life",
    isbn: "978-000-002",
    author: "Poimen Ministry",
    publisher: "Poimen Publications",
    category: "Discipleship",
    language: "Amharic",
    description:
      "A discipleship resource for believers who want to follow Jesus faithfully in daily life, family, work, church, friendship, and personal spiritual growth.",
    price: "250 ETB",
    isFree: false,
    cover:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80",
    publicationYear: "2026",
    loves: 189,
    downloads: 804,
    comments: 22,
    samplePages: [
      "Discipleship is not only what we learn on Sunday; it is how we live from Monday to Saturday.",
      "Jesus calls believers not only to believe in Him, but to walk with Him.",
      "A disciple grows through the Word, prayer, obedience, correction, and community.",
    ],
  },
  {
    id: "3",
    title: "Faith, Work, and Purpose",
    subtitle: "A theology of work for young Christians",
    isbn: "978-000-003",
    author: "Nahom Kebede",
    publisher: "Poimen Publications",
    category: "Youth",
    language: "English",
    description:
      "A youth-focused Christian book about work as worship, entrepreneurship as stewardship, skills as God-given tools, and dignity during waiting seasons.",
    price: "300 ETB",
    isFree: false,
    cover:
      "https://images.unsplash.com/photo-1526243741027-444d633d7365?auto=format&fit=crop&w=800&q=80",
    publicationYear: "2026",
    loves: 312,
    downloads: 980,
    comments: 44,
    samplePages: [
      "Work is not punishment; it is part of human purpose under God.",
      "Your skill is not random. It can become a tool of service, provision, creativity, and worship.",
      "Waiting seasons are not wasted when God is forming discipline, humility, and wisdom inside you.",
    ],
  },
];

export const updates = [
  {
    id: "1",
    title: "Poimen Library is preparing new discipleship resources",
    date: "May 2026",
    body: "New Christian books and teaching materials are being organized for churches, leaders, youth, and families.",
    loves: 95,
    comments: 12,
  },
  {
    id: "2",
    title: "Ministry gallery is now part of the website",
    date: "May 2026",
    body: "Visitors can see photos from teachings, trainings, outreach activities, book events, and ministry work.",
    loves: 121,
    comments: 18,
  },
  {
    id: "3",
    title: "Email registration selected for easier access",
    date: "May 2026",
    body: "Users will register with full name, email, optional phone number, and password.",
    loves: 67,
    comments: 8,
  },
];

export const galleryItems = [
  {
    id: "1",
    title: "Teaching and training session",
    category: "Training",
    image:
      "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1000&q=80",
    loves: 140,
  },
  {
    id: "2",
    title: "Books and resource preparation",
    category: "Books",
    image:
      "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80",
    loves: 116,
  },
  {
    id: "3",
    title: "Community ministry moment",
    category: "Outreach",
    image:
      "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1000&q=80",
    loves: 204,
  },
  {
    id: "4",
    title: "Youth learning program",
    category: "Youth",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80",
    loves: 178,
  },
];

export const publicComments = [
  {
    id: "1",
    user: "Abel Tesfaye",
    targetId: "1",
    body: "This book helped me understand leadership in a biblical way.",
    date: "May 5, 2026",
  },
  {
    id: "2",
    user: "Martha Daniel",
    targetId: "1",
    body: "Beautiful resource. I would love to use this with our youth group.",
    date: "May 5, 2026",
  },
  {
    id: "3",
    user: "Samuel Bekele",
    targetId: "2",
    body: "The discipleship explanation is simple and powerful.",
    date: "May 4, 2026",
  },
];