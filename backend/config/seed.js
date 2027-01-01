const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const Book = require('../models/Book');
const Donation = require('../models/Donation');
const BorrowRequest = require('../models/BorrowRequest');
const Return = require('../models/Return');
const ExchangeRequest = require('../models/ExchangeRequest');
const Notification = require('../models/Notification');

const SCHOOL_LIBRARY_EXTRA_BOOKS = [
  {
    title: 'Conceptual Physics',
    author: 'Paul G. Hewitt',
    isbn: '9780321909107',
    categorySlug: 'school-textbooks',
    publisher: 'Pearson',
    publicationYear: 2014,
    description:
      'Accessible high-school and introductory physics textbook focusing on clear physical intuition, mechanics, waves, electricity, and optics.',
    coverImage: '/covers/conceptual-physics.jpg',
    totalCopies: 5,
    availableCopies: 4,
    borrowCount: 61,
    averageRating: 4.8,
    isFeatured: true,
  },
  {
    title: 'Campbell Biology',
    author: 'Lisa A. Urry, Michael L. Cain & Steven A. Wasserman',
    isbn: '9780134093413',
    categorySlug: 'school-textbooks',
    publisher: 'Pearson',
    publicationYear: 2017,
    description:
      'Standard school and AP biology reference covering cell structure, genetics, evolution, plant physiology, and ecology.',
    coverImage: '/covers/campbell-biology.jpg',
    totalCopies: 4,
    availableCopies: 3,
    borrowCount: 54,
    averageRating: 4.9,
    isFeatured: false,
  },
  {
    title: 'The Elements of Style',
    author: 'William Strunk Jr. & E.B. White',
    isbn: '9780205309023',
    categorySlug: 'school-textbooks',
    publisher: 'Pearson',
    publicationYear: 1999,
    description:
      'Essential English writing and grammar handbook trusted by high school students, teachers, and editors for clear prose.',
    coverImage: '/covers/elements-of-style.jpg',
    totalCopies: 6,
    availableCopies: 5,
    borrowCount: 49,
    averageRating: 4.7,
    isFeatured: false,
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    isbn: '9780061120084',
    categorySlug: 'school-textbooks',
    publisher: 'Harper Perennial',
    publicationYear: 2006,
    description:
      'Pulitzer Prize-winning school literature classic exploring justice, courage, and empathy through young Scout Finch.',
    coverImage: '/covers/to-kill-a-mockingbird.jpg',
    totalCopies: 5,
    availableCopies: 4,
    borrowCount: 79,
    averageRating: 4.9,
    isFeatured: true,
  },
  {
    title: '1984',
    author: 'George Orwell',
    isbn: '9780451524935',
    categorySlug: 'fiction-literature',
    publisher: 'Signet Classic',
    publicationYear: 1950,
    description:
      'A landmark dystopian library classic examining surveillance, truth, language, and individual freedom.',
    coverImage: '/covers/1984-orwell.jpg',
    totalCopies: 4,
    availableCopies: 3,
    borrowCount: 72,
    averageRating: 4.8,
    isFeatured: false,
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    isbn: '9780062315007',
    categorySlug: 'fiction-literature',
    publisher: 'HarperOne',
    publicationYear: 2014,
    description:
      'An inspiring fable about a young shepherd’s journey to discover his personal legend, resilience, and purpose.',
    coverImage: '/covers/alchemist.jpg',
    totalCopies: 5,
    availableCopies: 4,
    borrowCount: 84,
    averageRating: 4.7,
    isFeatured: false,
  },
  {
    title: 'The Story of My Experiments with Truth',
    author: 'Mahatma Gandhi',
    isbn: '9780807059098',
    categorySlug: 'history-biography',
    publisher: 'Beacon Press',
    publicationYear: 1993,
    description:
      'Widely studied school and public library autobiography recounting Gandhi’s childhood, education, and principles of non-violence.',
    coverImage: '/covers/gandhi-autobiography.jpg',
    totalCopies: 4,
    availableCopies: 4,
    borrowCount: 57,
    averageRating: 4.8,
    isFeatured: false,
  },
  {
    title: "Harry Potter and the Sorcerer's Stone",
    author: 'J.K. Rowling',
    isbn: '9780590353427',
    categorySlug: 'children-young-adult',
    publisher: 'Scholastic',
    publicationYear: 1998,
    description:
      'The beloved young-adult library favorite introducing Hogwarts School of Witchcraft and Wizardry, friendship, and bravery.',
    coverImage: '/covers/harry-potter-1.jpg',
    totalCopies: 5,
    availableCopies: 3,
    borrowCount: 95,
    averageRating: 4.9,
    isFeatured: true,
  },
  {
    title: 'The Little Prince',
    author: 'Antoine de Saint-Exupéry',
    isbn: '9780156012195',
    categorySlug: 'children-young-adult',
    publisher: 'Mariner Books',
    publicationYear: 2000,
    description:
      'A timeless illustrated school-library classic about curiosity, friendship, and seeing what is essential with the heart.',
    coverImage: '/covers/little-prince.jpg',
    totalCopies: 4,
    availableCopies: 4,
    borrowCount: 68,
    averageRating: 4.9,
    isFeatured: false,
  },
  {
    title: 'Wonder',
    author: 'R.J. Palacio',
    isbn: '9780375869020',
    categorySlug: 'children-young-adult',
    publisher: 'Knopf Books for Young Readers',
    publicationYear: 2012,
    description:
      'An uplifting school community story celebrating kindness, inclusion, and courage as Auggie Pullman enters fifth grade.',
    coverImage: '/covers/wonder.jpg',
    totalCopies: 4,
    availableCopies: 3,
    borrowCount: 62,
    averageRating: 4.8,
    isFeatured: false,
  },
];

async function syncRealCoversAndSchoolCatalog() {
  const coversDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'covers');

  // 1. Upgrade any .svg cover paths to downloaded .jpg real covers when available
  const books = await Book.find();
  for (const b of books) {
    if (b.coverImage && b.coverImage.startsWith('/covers/') && b.coverImage.endsWith('.svg')) {
      const jpgFile = b.coverImage.replace(/\.svg$/, '.jpg');
      if (fs.existsSync(path.join(coversDir, path.basename(jpgFile)))) {
        await Book.findByIdAndUpdate(b._id, { $set: { coverImage: jpgFile } }, { new: true });
      }
    }
  }

  const donations = await Donation.find();
  for (const d of donations) {
    if (d.coverImage && d.coverImage.startsWith('/covers/') && d.coverImage.endsWith('.svg')) {
      const jpgFile = d.coverImage.replace(/\.svg$/, '.jpg');
      if (fs.existsSync(path.join(coversDir, path.basename(jpgFile)))) {
        await Donation.findByIdAndUpdate(d._id, { $set: { coverImage: jpgFile } }, { new: true });
      }
    }
  }

  const exchanges = await ExchangeRequest.find({ recordType: 'listing' });
  for (const ex of exchanges) {
    if (ex.offeredBookCover && ex.offeredBookCover.startsWith('/covers/') && ex.offeredBookCover.endsWith('.svg')) {
      const jpgFile = ex.offeredBookCover.replace(/\.svg$/, '.jpg');
      if (fs.existsSync(path.join(coversDir, path.basename(jpgFile)))) {
        await ExchangeRequest.findByIdAndUpdate(ex._id, { $set: { offeredBookCover: jpgFile } }, { new: true });
      }
    }
  }

  // 2. Ensure School & Library categories exist
  const extraCategories = [
    {
      name: 'School & K-12 Textbooks',
      slug: 'school-textbooks',
      description: 'School physics, biology, mathematics, English grammar, and K-12 academic curriculum essentials.',
      color: '#1E6091',
    },
    {
      name: 'Children & Young Adult',
      slug: 'children-young-adult',
      description: 'Beloved school reading-list classics, middle-grade adventures, and young adult literature.',
      color: '#B5651D',
    },
  ];

  const catBySlug = {};
  const allCats = await Category.find();
  for (const c of allCats) catBySlug[c.slug] = c;
  for (const catDef of extraCategories) {
    if (!catBySlug[catDef.slug]) {
      catBySlug[catDef.slug] = await Category.create(catDef);
    }
  }

  // 3. Insert any missing School & Library books idempotently
  const adminUser = await User.findOne({ role: 'admin' });
  for (const extra of SCHOOL_LIBRARY_EXTRA_BOOKS) {
    const exists = await Book.findOne({ isbn: extra.isbn });
    if (!exists && catBySlug[extra.categorySlug]) {
      await Book.create({
        title: extra.title,
        author: extra.author,
        isbn: extra.isbn,
        category: catBySlug[extra.categorySlug]._id,
        publisher: extra.publisher,
        publicationYear: extra.publicationYear,
        description: extra.description,
        coverImage: extra.coverImage,
        totalCopies: extra.totalCopies,
        availableCopies: extra.availableCopies,
        availabilityStatus: 'available',
        borrowCount: extra.borrowCount,
        averageRating: extra.averageRating,
        reviewCount: 0,
        reviews: [],
        isFeatured: extra.isFeatured,
        addedBy: adminUser?._id,
      });
    }
  }
}

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    await syncRealCoversAndSchoolCatalog();
    return { seeded: false, synced: true };
  }

  console.log('Seeding BookBridge database with realistic library data...');

  const adminEmail = String(process.env.ADMIN_EMAIL || 'admin@bookbridge.org').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const [adminHash, librarianHash, memberHash] = await Promise.all([
    bcrypt.hash(adminPassword, 10),
    bcrypt.hash('Librarian@123', 10),
    bcrypt.hash('Member@123', 10),
  ]);

  const admin = await User.create({
    name: 'Dr. Elena Vance',
    email: adminEmail,
    password: adminHash,
    role: 'admin',
    phone: '+1 (555) 210-4400',
    address: 'Central Civic Library, Wing A',
    bio: 'Director of Digital Collections and Community Literacy Initiatives at BookBridge.',
    isActive: true,
  });

  const librarian = await User.create({
    name: 'Marcus Sterling',
    email: 'librarian@bookbridge.org',
    password: librarianHash,
    role: 'librarian',
    phone: '+1 (555) 210-4422',
    address: 'Central Civic Library, Circulation Desk',
    bio: 'Head Circulation Librarian managing lending workflows, returns, and book preservation.',
    isActive: true,
  });

  const member = await User.create({
    name: 'Aarav Sharma',
    email: 'member@bookbridge.org',
    password: memberHash,
    role: 'member',
    phone: '+1 (555) 891-3302',
    address: '42 Oakwood Avenue, Apt 4B',
    bio: 'Computer science undergrad passionate about systems design, classic literature, and community book swaps.',
    isActive: true,
  });

  const maya = await User.create({
    name: 'Maya Lin',
    email: 'maya@bookbridge.org',
    password: memberHash,
    role: 'member',
    phone: '+1 (555) 743-1988',
    address: '118 Maple Crescent',
    bio: 'Educator and avid reader sharing STEM and historical non-fiction across neighborhoods.',
    isActive: true,
  });

  const categoriesData = [
    {
      name: 'Fiction & Literature',
      slug: 'fiction-literature',
      description: 'Timeless novels, contemporary fiction, short stories, and literary classics.',
      color: '#1E3A6E',
    },
    {
      name: 'Computer Science & Tech',
      slug: 'computer-science-tech',
      description: 'Software architecture, algorithms, AI, systems engineering, and web development.',
      color: '#0F2547',
    },
    {
      name: 'Science & Mathematics',
      slug: 'science-mathematics',
      description: 'Physics, biology, astronomy, pure mathematics, and popular science.',
      color: '#2B5B84',
    },
    {
      name: 'History & Biography',
      slug: 'history-biography',
      description: 'World history, cultural studies, memoirs, and notable biographies.',
      color: '#7A542E',
    },
    {
      name: 'Philosophy & Psychology',
      slug: 'philosophy-psychology',
      description: 'Human cognition, ethics, behavioral science, and classical philosophy.',
      color: '#5B4B8A',
    },
    {
      name: 'Business & Economics',
      slug: 'business-economics',
      description: 'Entrepreneurship, macroeconomics, leadership, and product strategy.',
      color: '#276749',
    },
    {
      name: 'Engineering & Textbooks',
      slug: 'engineering-textbooks',
      description: 'Core engineering subjects, university semester textbooks, placement prep, and campus survival guides.',
      color: '#9B2226',
    },
    {
      name: 'School & K-12 Textbooks',
      slug: 'school-textbooks',
      description: 'School physics, biology, mathematics, English grammar, and K-12 academic curriculum essentials.',
      color: '#1E6091',
    },
    {
      name: 'Children & Young Adult',
      slug: 'children-young-adult',
      description: 'Beloved school reading-list classics, middle-grade adventures, and young adult literature.',
      color: '#B5651D',
    },
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const created = await Category.create(cat);
    categories[cat.slug] = created;
  }

  const booksData = [
    {
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      isbn: '9780134494166',
      category: categories['computer-science-tech']._id,
      publisher: 'Pearson',
      publicationYear: 2017,
      description:
        'A definitive guide to software structure and design principles, helping engineers build systems that remain maintainable over decades.',
      coverImage: '/covers/clean-architecture.jpg',
      totalCopies: 4,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 42,
      isFeatured: true,
      addedBy: admin._id,
      reviews: [
        {
          user: member._id,
          rating: 5,
          comment: 'Essential reading for structuring modular backend and frontend services.',
          createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
        },
      ],
      averageRating: 5,
      reviewCount: 1,
    },
    {
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '9781449373320',
      category: categories['computer-science-tech']._id,
      publisher: "O'Reilly Media",
      publicationYear: 2017,
      description:
        'Explores the big ideas behind reliable, scalable, and maintainable distributed systems, databases, and stream processing.',
      coverImage: '/covers/ddia.jpg',
      totalCopies: 3,
      availableCopies: 2,
      availabilityStatus: 'available',
      borrowCount: 58,
      isFeatured: true,
      addedBy: admin._id,
      reviews: [
        {
          user: maya._id,
          rating: 5,
          comment: 'The clearest explanation of distributed consensus and replication ever written.',
          createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
        },
      ],
      averageRating: 5,
      reviewCount: 1,
    },
    {
      title: 'Atomic Habits',
      author: 'James Clear',
      isbn: '9780735211292',
      category: categories['philosophy-psychology']._id,
      publisher: 'Avery',
      publicationYear: 2018,
      description:
        'An actionable framework for building good habits, breaking bad ones, and mastering tiny behaviors that lead to remarkable results.',
      coverImage: '/covers/atomic-habits.jpg',
      totalCopies: 5,
      availableCopies: 4,
      availabilityStatus: 'available',
      borrowCount: 74,
      isFeatured: true,
      addedBy: librarian._id,
      reviews: [
        {
          user: member._id,
          rating: 5,
          comment: 'Practical and immediately applicable to daily study routines.',
          createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        },
      ],
      averageRating: 5,
      reviewCount: 1,
    },
    {
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      isbn: '9780062316097',
      category: categories['history-biography']._id,
      publisher: 'Harper',
      publicationYear: 2015,
      description:
        'A sweeping narrative tracing how Homo sapiens came to dominate the planet through cognitive, agricultural, and scientific revolutions.',
      coverImage: '/covers/sapiens.jpg',
      totalCopies: 3,
      availableCopies: 2,
      availabilityStatus: 'available',
      borrowCount: 63,
      isFeatured: true,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'The Midnight Library',
      author: 'Matt Haig',
      isbn: '9780525559474',
      category: categories['fiction-literature']._id,
      publisher: 'Viking',
      publicationYear: 2020,
      description:
        'Between life and death there is a library where every book offers a chance to try another life you could have lived.',
      coverImage: '/covers/midnight-library.jpg',
      totalCopies: 4,
      availableCopies: 4,
      availabilityStatus: 'available',
      borrowCount: 39,
      isFeatured: true,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.6,
      reviewCount: 0,
    },
    {
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      isbn: '9780553380163',
      category: categories['science-mathematics']._id,
      publisher: 'Bantam Books',
      publicationYear: 1998,
      description:
        'An accessible landmark exploration of cosmology, black holes, quantum mechanics, and the origins of our universe.',
      coverImage: '/covers/brief-history-time.jpg',
      totalCopies: 3,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 47,
      isFeatured: false,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Thinking, Fast and Slow',
      author: 'Daniel Kahneman',
      isbn: '9780374533557',
      category: categories['philosophy-psychology']._id,
      publisher: 'Farrar, Straus and Giroux',
      publicationYear: 2011,
      description:
        'Nobel laureate Daniel Kahneman unveils the two systems that drive the way we think, judge, and make decisions.',
      coverImage: '/covers/thinking-fast-slow.jpg',
      totalCopies: 2,
      availableCopies: 2,
      availabilityStatus: 'available',
      borrowCount: 31,
      isFeatured: false,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.6,
      reviewCount: 0,
    },
    {
      title: 'Zero to One',
      author: 'Peter Thiel',
      isbn: '9780804139298',
      category: categories['business-economics']._id,
      publisher: 'Crown Business',
      publicationYear: 2014,
      description:
        'Notes on startups, innovation, and how to build companies that create entirely new value rather than copying existing models.',
      coverImage: '/covers/zero-to-one.jpg',
      totalCopies: 3,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 28,
      isFeatured: false,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.4,
      reviewCount: 0,
    },
    {
      title: 'Project Hail Mary',
      author: 'Andy Weir',
      isbn: '9780593135204',
      category: categories['fiction-literature']._id,
      publisher: 'Ballantine Books',
      publicationYear: 2021,
      description:
        'A lone astronaut wakes up millions of miles from Earth with an urgent scientific mystery that holds the key to humanity’s survival.',
      coverImage: '/covers/project-hail-mary.jpg',
      totalCopies: 3,
      availableCopies: 2,
      availabilityStatus: 'available',
      borrowCount: 53,
      isFeatured: true,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'The Pragmatic Programmer',
      author: 'David Thomas & Andrew Hunt',
      isbn: '9780135957059',
      category: categories['computer-science-tech']._id,
      publisher: 'Addison-Wesley',
      publicationYear: 2019,
      description:
        '20th Anniversary Edition covering timeless engineering craftsmanship, debugging, automation, and adaptable software design.',
      coverImage: '/covers/pragmatic-programmer.jpg',
      totalCopies: 2,
      availableCopies: 2,
      availabilityStatus: 'available',
      borrowCount: 36,
      isFeatured: false,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Cosmos',
      author: 'Carl Sagan',
      isbn: '9780345539434',
      category: categories['science-mathematics']._id,
      publisher: 'Ballantine Books',
      publicationYear: 2013,
      description:
        'A poetic journey through 15 billion years of cosmic evolution, science, and civilization.',
      coverImage: '/covers/cosmos.jpg',
      totalCopies: 2,
      availableCopies: 2,
      availabilityStatus: 'available',
      borrowCount: 25,
      isFeatured: false,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'The Psychology of Money',
      author: 'Morgan Housel',
      isbn: '9780857197689',
      category: categories['business-economics']._id,
      publisher: 'Harriman House',
      publicationYear: 2020,
      description:
        'Timeless lessons on wealth, greed, and happiness showing how financial success depends more on behavior than spreadsheets.',
      coverImage: '/covers/psychology-of-money.jpg',
      totalCopies: 3,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 44,
      isFeatured: false,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'The Engineering Life: Late Nights, Labs & Breakthroughs',
      author: 'BookBridge Campus Press',
      isbn: '9780999881125',
      category: categories['engineering-textbooks']._id,
      publisher: 'Campus Editions',
      publicationYear: 2025,
      description:
        'An honest, inspiring guide to surviving and thriving in engineering college—covering hackathon sprints, viva preparation, hostel study groups, internships, and turning mini-projects into real products.',
      coverImage: '/covers/engineering-life.svg',
      totalCopies: 5,
      availableCopies: 4,
      availabilityStatus: 'available',
      borrowCount: 82,
      isFeatured: true,
      addedBy: admin._id,
      reviews: [
        {
          user: member._id,
          rating: 5,
          comment: 'Feels like every engineering semester in one book—super relatable and motivating!',
          createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        },
      ],
      averageRating: 5,
      reviewCount: 1,
    },
    {
      title: 'Introduction to Algorithms (CLRS)',
      author: 'Cormen, Leiserson, Rivest & Stein',
      isbn: '9780262046305',
      category: categories['engineering-textbooks']._id,
      publisher: 'MIT Press',
      publicationYear: 2022,
      description:
        'The gold-standard engineering textbook on data structures, graph algorithms, dynamic programming, and computational complexity.',
      coverImage: '/covers/clrs-algorithms.jpg',
      totalCopies: 4,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 69,
      isFeatured: true,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'Operating System Concepts',
      author: 'Silberschatz, Galvin & Gagne',
      isbn: '9781119800361',
      category: categories['engineering-textbooks']._id,
      publisher: 'Wiley',
      publicationYear: 2021,
      description:
        'Comprehensive engineering guide to processes, threads, CPU scheduling, deadlocks, virtual memory, and file systems.',
      coverImage: '/covers/operating-systems.jpg',
      totalCopies: 4,
      availableCopies: 4,
      availabilityStatus: 'available',
      borrowCount: 51,
      isFeatured: false,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Database System Concepts',
      author: 'Silberschatz, Korth & Sudarshan',
      isbn: '9780078022159',
      category: categories['engineering-textbooks']._id,
      publisher: 'McGraw-Hill',
      publicationYear: 2019,
      description:
        'Foundational engineering textbook covering relational algebra, SQL, normalization, indexing, B+ trees, and transaction ACID guarantees.',
      coverImage: '/covers/dbms-concepts.jpg',
      totalCopies: 3,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 48,
      isFeatured: false,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Computer Networking: A Top-Down Approach',
      author: 'James F. Kurose & Keith W. Ross',
      isbn: '9780136681557',
      category: categories['engineering-textbooks']._id,
      publisher: 'Pearson',
      publicationYear: 2021,
      description:
        'Explains HTTP, DNS, TCP/UDP, routing protocols, and wireless networks from the application layer down to the physical wire.',
      coverImage: '/covers/computer-networking.jpg',
      totalCopies: 3,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 45,
      isFeatured: false,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.8,
      reviewCount: 0,
    },
    {
      title: 'Higher Engineering Mathematics',
      author: 'B.S. Grewal',
      isbn: '9788193328491',
      category: categories['engineering-textbooks']._id,
      publisher: 'Khanna Publishers',
      publicationYear: 2020,
      description:
        'Classic semester companion covering linear algebra, differential equations, Laplace transforms, probability, and numerical methods.',
      coverImage: '/covers/engineering-math.jpg',
      totalCopies: 6,
      availableCopies: 5,
      availabilityStatus: 'available',
      borrowCount: 77,
      isFeatured: false,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.7,
      reviewCount: 0,
    },
    {
      title: 'Cracking the Coding Interview',
      author: 'Gayle Laakmann McDowell',
      isbn: '9780984782857',
      category: categories['computer-science-tech']._id,
      publisher: 'CareerCup',
      publicationYear: 2015,
      description:
        '189 programming questions and step-by-step walkthroughs to help engineering students prepare for campus placements and technical interviews.',
      coverImage: '/covers/cracking-coding-interview.jpg',
      totalCopies: 5,
      availableCopies: 4,
      availabilityStatus: 'available',
      borrowCount: 91,
      isFeatured: true,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'System Design Interview – An Insider’s Guide',
      author: 'Alex Xu',
      isbn: '9781736049112',
      category: categories['computer-science-tech']._id,
      publisher: 'ByteByteGo',
      publicationYear: 2020,
      description:
        'Visual blueprints for designing rate limiters, URL shorteners, chat systems, news feeds, and distributed caches.',
      coverImage: '/covers/system-design-interview.jpg',
      totalCopies: 4,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 64,
      isFeatured: false,
      addedBy: admin._id,
      reviews: [],
      averageRating: 4.9,
      reviewCount: 0,
    },
    {
      title: 'The Phoenix Project: A Novel About IT & DevOps',
      author: 'Gene Kim, Kevin Behr & George Spafford',
      isbn: '9781942788294',
      category: categories['engineering-textbooks']._id,
      publisher: 'IT Revolution Press',
      publicationYear: 2018,
      description:
        'A fast-paced engineering life novel following an IT manager racing against a 90-day deadline to rescue a chaotic software launch.',
      coverImage: '/covers/phoenix-project.jpg',
      totalCopies: 3,
      availableCopies: 3,
      availabilityStatus: 'available',
      borrowCount: 52,
      isFeatured: false,
      addedBy: librarian._id,
      reviews: [],
      averageRating: 4.8,
      reviewCount: 0,
    },
  ];

  const createdBooks = [];
  for (const b of booksData) {
    createdBooks.push(await Book.create(b));
  }

  const now = Date.now();
  const day = 86400000;

  // Sample Borrow Requests (active borrowed, overdue, pending, returned)
  await BorrowRequest.create({
    user: member._id,
    book: createdBooks[0]._id, // Clean Architecture
    requestDate: new Date(now - 5 * day).toISOString(),
    durationDays: 14,
    borrowDate: new Date(now - 4 * day).toISOString(),
    dueDate: new Date(now + 10 * day).toISOString(),
    status: 'borrowed',
    approvedBy: librarian._id,
    notes: 'Approved for 14-day circulation.',
  });

  await BorrowRequest.create({
    user: member._id,
    book: createdBooks[3]._id, // Sapiens (Overdue sample!)
    requestDate: new Date(now - 20 * day).toISOString(),
    durationDays: 14,
    borrowDate: new Date(now - 19 * day).toISOString(),
    dueDate: new Date(now - 5 * day).toISOString(),
    status: 'overdue',
    approvedBy: librarian._id,
    notes: 'Past due by 5 days.',
  });

  const returnedBorrow = await BorrowRequest.create({
    user: member._id,
    book: createdBooks[2]._id, // Atomic Habits
    requestDate: new Date(now - 25 * day).toISOString(),
    durationDays: 14,
    borrowDate: new Date(now - 24 * day).toISOString(),
    dueDate: new Date(now - 10 * day).toISOString(),
    returnDate: new Date(now - 11 * day).toISOString(),
    status: 'returned',
    approvedBy: librarian._id,
  });

  await BorrowRequest.create({
    user: maya._id,
    book: createdBooks[1]._id, // Designing Data-Intensive Applications
    requestDate: new Date(now - 1 * day).toISOString(),
    durationDays: 14,
    status: 'pending',
    notes: 'Needed for distributed systems seminar.',
  });

  const returnPendingBorrow = await BorrowRequest.create({
    user: maya._id,
    book: createdBooks[8]._id, // Project Hail Mary
    requestDate: new Date(now - 12 * day).toISOString(),
    durationDays: 14,
    borrowDate: new Date(now - 11 * day).toISOString(),
    dueDate: new Date(now + 3 * day).toISOString(),
    status: 'return_requested',
    approvedBy: librarian._id,
  });

  // Sample Returns
  await Return.create({
    borrowRequest: returnedBorrow._id,
    user: member._id,
    book: createdBooks[2]._id,
    requestedAt: new Date(now - 11 * day).toISOString(),
    verifiedAt: new Date(now - 11 * day).toISOString(),
    verifiedBy: librarian._id,
    conditionOnReturn: 'Like New',
    isLate: false,
    daysLate: 0,
    lateStatus: 'on_time',
    notes: 'Returned in spotless condition.',
    status: 'verified',
  });

  await Return.create({
    borrowRequest: returnPendingBorrow._id,
    user: maya._id,
    book: createdBooks[8]._id,
    requestedAt: new Date(now - 3600000 * 4).toISOString(),
    conditionOnReturn: 'Good',
    isLate: false,
    daysLate: 0,
    lateStatus: 'on_time',
    notes: 'Dropped at front desk return bin.',
    status: 'pending_verification',
  });

  // Sample Donations
  await Donation.create({
    donor: member._id,
    title: 'Educated: A Memoir',
    author: 'Tara Westover',
    isbn: '9780399590504',
    category: categories['history-biography']._id,
    publisher: 'Random House',
    publicationYear: 2018,
    condition: 'Like New',
    coverImage: '/covers/educated.jpg',
    description: 'Hardcover copy gently read once, donated to support community biography shelf.',
    status: 'pending',
  });

  await Donation.create({
    donor: maya._id,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: categories['computer-science-tech']._id,
    publisher: 'Prentice Hall',
    publicationYear: 2008,
    condition: 'Good',
    coverImage: '/covers/clean-code.jpg',
    description: 'Classic software craftsmanship textbook for students.',
    status: 'approved',
    reviewedBy: admin._id,
    reviewNotes: 'Added to CS & Tech reference collection. Thank you!',
    reviewedAt: new Date(now - 6 * day).toISOString(),
  });

  // Sample Exchange Listings & Requests
  const listing1 = await ExchangeRequest.create({
    recordType: 'listing',
    owner: maya._id,
    offeredBookTitle: 'Dune',
    offeredBookAuthor: 'Frank Herbert',
    offeredBookCategory: 'Fiction & Literature',
    offeredBookCondition: 'Like New',
    offeredBookCover: '/covers/dune.jpg',
    offeredBookDescription: 'Deluxe paperback edition, zero creases. Looking to swap for sci-fi or tech classics.',
    wantedBookTitle: 'Project Hail Mary or The Pragmatic Programmer',
    location: 'Northside Reading Room',
    status: 'available',
  });

  await ExchangeRequest.create({
    recordType: 'listing',
    owner: member._id,
    offeredBookTitle: 'Deep Work',
    offeredBookAuthor: 'Cal Newport',
    offeredBookCategory: 'Philosophy & Psychology',
    offeredBookCondition: 'Good',
    offeredBookCover: '/covers/deep-work.jpg',
    offeredBookDescription: 'Clean copy with minimal bookmark wear. Happy to trade locally.',
    wantedBookTitle: 'Thinking, Fast and Slow or any History book',
    location: 'Central Civic Library',
    status: 'available',
  });

  await ExchangeRequest.create({
    recordType: 'request',
    listing: listing1._id,
    requester: member._id,
    recipient: maya._id,
    requesterBookTitle: 'The Pragmatic Programmer',
    requesterBookAuthor: 'David Thomas & Andrew Hunt',
    requesterBookCondition: 'Like New',
    message: 'Hi Maya! Would love to swap my copy of The Pragmatic Programmer for Dune.',
    status: 'pending',
  });

  // Sample Notifications
  await Notification.create([
    {
      user: member._id,
      type: 'overdue',
      title: 'Overdue Book Reminder',
      message: '"Sapiens: A Brief History of Humankind" is 5 days overdue. Please submit a return request.',
      link: '/borrowings',
      isRead: false,
    },
    {
      user: member._id,
      type: 'borrow_approved',
      title: 'Borrowing Request Approved',
      message: 'Your loan for "Clean Architecture" has been approved for 14 days.',
      link: '/borrowings',
      isRead: true,
    },
    {
      user: maya._id,
      type: 'exchange_request',
      title: 'New Book Exchange Proposal',
      message: 'Aarav Sharma offered "The Pragmatic Programmer" for your listing "Dune".',
      link: '/exchange',
      isRead: false,
    },
    {
      user: librarian._id,
      type: 'system',
      title: 'Pending Library Tasks',
      message: '1 borrow request, 1 return verification, and 1 book donation await librarian review.',
      link: '/admin/circulation',
      isRead: false,
    },
  ]);

  await syncRealCoversAndSchoolCatalog();
  console.log('BookBridge seed completed successfully.');
  return { seeded: true };
}

if (require.main === module) {
  require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
  const { connectDB } = require('./db');
  connectDB()
    .then(() => seedIfEmpty())
    .then((res) => {
      console.log('Seed result:', res);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
