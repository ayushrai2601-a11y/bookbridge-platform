const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const Book = require('../models/Book');
const Donation = require('../models/Donation');
const BorrowRequest = require('../models/BorrowRequest');
const Return = require('../models/Return');
const ExchangeRequest = require('../models/ExchangeRequest');
const Notification = require('../models/Notification');

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return { seeded: false };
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
      coverImage: '/covers/clean-architecture.svg',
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
      coverImage: '/covers/ddia.svg',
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
      coverImage: '/covers/atomic-habits.svg',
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
      coverImage: '/covers/sapiens.svg',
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
      coverImage: '/covers/midnight-library.svg',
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
      coverImage: '/covers/brief-history-time.svg',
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
      coverImage: '/covers/thinking-fast-slow.svg',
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
      coverImage: '/covers/zero-to-one.svg',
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
      coverImage: '/covers/project-hail-mary.svg',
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
      coverImage: '/covers/pragmatic-programmer.svg',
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
      coverImage: '/covers/cosmos.svg',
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
      coverImage: '/covers/psychology-of-money.svg',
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
      coverImage: '/covers/clrs-algorithms.svg',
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
      coverImage: '/covers/operating-systems.svg',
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
      coverImage: '/covers/dbms-concepts.svg',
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
      coverImage: '/covers/computer-networking.svg',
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
      coverImage: '/covers/engineering-math.svg',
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
      coverImage: '/covers/cracking-coding-interview.svg',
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
      coverImage: '/covers/system-design-interview.svg',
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
      coverImage: '/covers/phoenix-project.svg',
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
    coverImage: '/covers/educated.svg',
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
    coverImage: '/covers/clean-code.svg',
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
    offeredBookCover: '/covers/dune.svg',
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
    offeredBookCover: '/covers/deep-work.svg',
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
