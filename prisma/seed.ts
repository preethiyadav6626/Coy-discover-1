import 'dotenv/config';
import { PrismaClient, SwipeAction } from '@prisma/client';

const prisma = new PrismaClient();

export const DEMO_USER = {
  id: 'demo-user-001',
  name: 'Alex Mercer',
  email: 'alex.mercer@coy.demo',
  profile: {
    id: 'demo-profile-001',
    name: 'Alex Mercer',
    age: 24,
    photo: '/images/profiles/demo-user.svg',
    bio: 'Product designer & weekend trail runner looking for good pour-over coffee and museum buddies.',
    city: 'San Francisco',
    college: 'UC Berkeley',
    interests: ['Design', 'Coffee', 'Trail Running', 'Photography'],
  },
};

interface SeedProfileInput {
  id: string;
  userId: string | null;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string | null;
  college: string | null;
  interests: string[];
  hasLikedDemoUser?: boolean;
}

export const SEED_PROFILES: SeedProfileInput[] = [
  {
    id: 'profile-001',
    userId: 'user-001',
    name: 'Maya Lin',
    age: 23,
    photo: '/images/profiles/profile-01.svg',
    bio: 'Ceramics nerd, vinyl collector, and always hunting for the best ramen spot in town.',
    city: 'San Francisco',
    college: 'Stanford University',
    interests: ['Ceramics', 'Vinyl', 'Ramen', 'Indie Film'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-002',
    userId: 'user-002',
    name: 'Priya Nair',
    age: 22,
    photo: '/images/profiles/profile-02.svg',
    bio: 'Architecture grad student who sketches in cafes and cries at well-directed sci-fi movies.',
    city: 'Oakland',
    college: 'UC Berkeley',
    interests: ['Architecture', 'Sketching', 'Sci-Fi', 'Matcha'],
    hasLikedDemoUser: true,
  },
  {
    id: 'profile-003',
    userId: 'user-003',
    name: 'Liam O’Connor',
    age: 25,
    photo: '/images/profiles/profile-03.svg',
    bio: 'Rock climber by morning, sourdough baker by evening. Bonus points if you have a dog.',
    city: 'Seattle',
    college: 'University of Washington',
    interests: ['Bouldering', 'Baking', 'Dogs', 'Camping'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-004',
    userId: 'user-004',
    name: 'Sofia Alvarez',
    age: 24,
    photo: '/images/profiles/profile-04.svg',
    bio: 'Documentary producer who knows way too many trivia facts about ocean conservation.',
    city: 'Los Angeles',
    college: 'UCLA',
    interests: ['Filmmaking', 'Surfing', 'Trivia', 'Cooking'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-005',
    userId: 'user-005',
    name: 'Elena Rostova',
    age: 23,
    photo: '/images/profiles/profile-05.svg',
    bio: 'Classical cellist turned synth-pop hobbyist. Looking for someone to explore bookshops with.',
    city: 'New York',
    college: 'Columbia University',
    interests: ['Music', 'Bookshops', 'Synthesizers', 'Espresso'],
    hasLikedDemoUser: true,
  },
  {
    id: 'profile-006',
    userId: 'user-006',
    name: 'Marcus Vance',
    age: 26,
    photo: '/images/profiles/profile-06.svg',
    bio: 'Data journalist & marathoner. Tell me your most controversial pizza topping opinion.',
    city: 'Chicago',
    college: 'Northwestern University',
    interests: ['Running', 'Journalism', 'Chess', 'Pizza'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-007',
    userId: 'user-007',
    name: 'Chloe Kim',
    age: 21,
    photo: '/images/profiles/profile-07.svg',
    bio: 'UX researcher with an unhealthy obsession for vintage film cameras and botanical gardens.',
    city: 'Boston',
    college: 'MIT',
    interests: ['Film Photography', 'Botany', 'UX Design', 'Tea'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-008',
    userId: 'user-008',
    name: 'Zoe Bennett',
    age: 24,
    photo: '/images/profiles/profile-08.svg',
    bio: 'Frontend engineer who spends weekends paddleboarding and cooking spicy Thai curries.',
    city: 'San Francisco',
    college: null,
    interests: ['Paddleboarding', 'Thai Food', 'TypeScript', 'Travel'],
    hasLikedDemoUser: true,
  },
  {
    id: 'profile-009',
    userId: 'user-009',
    name: 'Noah Patel',
    age: 25,
    photo: '/images/profiles/profile-09.svg',
    bio: 'Robotics PhD candidate trying to teach my cat to fetch. Failing gracefully so far.',
    city: 'Cambridge',
    college: 'Harvard University',
    interests: ['Robotics', 'Cats', 'Cycling', 'Board Games'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-010',
    userId: 'user-010',
    name: 'Hannah Brooks',
    age: 22,
    photo: '/images/profiles/profile-10.svg',
    bio: 'Art history major with a soft spot for golden hour walks and acoustic playlists.',
    city: 'New York',
    college: 'NYU',
    interests: ['Art Museums', 'Playlists', 'Walking', 'Gelato'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-011',
    userId: 'user-011',
    name: 'Julian Reyes',
    age: 27,
    photo: '/images/profiles/profile-11.svg',
    bio: 'Sound designer who loves late-night taco trucks and sunrise hikes up coastal trails.',
    city: 'San Diego',
    college: 'UC San Diego',
    interests: ['Audio Design', 'Hiking', 'Tacos', 'Kayaking'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-012',
    userId: 'user-012',
    name: 'Aria Sharma',
    age: 23,
    photo: '/images/profiles/profile-12.svg',
    bio: 'Biotech researcher by day, amateur salsa dancer by night. Always down for street food.',
    city: 'San Francisco',
    college: 'UCSF',
    interests: ['Salsa', 'Biotech', 'Street Food', 'Podcasts'],
    hasLikedDemoUser: true,
  },
  {
    id: 'profile-013',
    userId: 'user-013',
    name: 'Ethan Brooks',
    age: 26,
    photo: '/images/profiles/profile-13.svg',
    bio: 'Landscape photographer chasing fog along the Pacific Coast Highway.',
    city: 'Portland',
    college: null,
    interests: ['Photography', 'Road Trips', 'Coffee', 'Vinyl'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-014',
    userId: 'user-014',
    name: 'Nora Lindqvist',
    age: 24,
    photo: '/images/profiles/profile-14.svg',
    bio: 'Sustainable fashion designer who thrifts better than anyone you know.',
    city: 'Austin',
    college: 'UT Austin',
    interests: ['Fashion', 'Thrifting', 'Live Music', 'Yoga'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-015',
    userId: 'user-015',
    name: 'Dev Kapoor',
    age: 25,
    photo: '/images/profiles/profile-15.svg',
    bio: 'Building climate-tech tools and perfecting my homemade masala chai recipe.',
    city: 'Denver',
    college: 'CU Boulder',
    interests: ['Climate Tech', 'Skiing', 'Chai', 'Tennis'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-016',
    userId: 'user-016',
    name: 'Camille Laurent',
    age: 23,
    photo: '/images/profiles/profile-16.svg',
    bio: 'Pastry chef apprentice who speaks three languages and never says no to a gallery opening.',
    city: 'Montreal',
    college: 'McGill University',
    interests: ['Baking', 'Languages', 'Art', 'Cycling'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-017',
    userId: 'user-017',
    name: 'Tessa Morgan',
    age: 24,
    photo: '/images/profiles/profile-17.svg',
    bio: 'Creative director & crossword addict. Let’s argue politely over whether hot dogs are sandwiches.',
    city: 'Brooklyn',
    college: 'Pratt Institute',
    interests: ['Crosswords', 'Typography', 'Jazz', 'Brunch'],
    hasLikedDemoUser: true,
  },
  {
    id: 'profile-018',
    userId: 'user-018',
    name: 'Owen Takahashi',
    age: 26,
    photo: '/images/profiles/profile-18.svg',
    bio: 'Industrial designer obsessed with Japanese woodworking and quiet Sunday mornings.',
    city: 'Seattle',
    college: null,
    interests: ['Woodworking', 'Design', 'Matcha', 'Minimalism'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-019',
    userId: 'user-019',
    name: 'Leah Goldstein',
    age: 22,
    photo: '/images/profiles/profile-19.svg',
    bio: 'Pre-med student who unwinds with pottery, stand-up comedy, and overly competitive Uno.',
    city: 'Ann Arbor',
    college: 'University of Michigan',
    interests: ['Pottery', 'Comedy', 'Volunteering', 'Running'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-020',
    userId: 'user-020',
    name: 'Mateo Silva',
    age: 25,
    photo: '/images/profiles/profile-20.svg',
    bio: 'Urban planner dreaming about walkable cities and perfecting ceviche.',
    city: 'Miami',
    college: 'University of Miami',
    interests: ['Urbanism', 'Cooking', 'Soccer', 'Architecture'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-021',
    userId: 'user-021',
    name: 'Sienna Hayes',
    age: 23,
    photo: '/images/profiles/profile-21.svg',
    bio: 'Book editor who reads two novels a week and still cries at Pixar intros.',
    city: 'Boston',
    college: 'Boston University',
    interests: ['Literature', 'Cinema', 'Writing', 'Coffee'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-022',
    userId: 'user-022',
    name: 'Lucas Meyer',
    age: 27,
    photo: '/images/profiles/profile-22.svg',
    bio: 'Systems engineer who plays jazz saxophone and restores vintage road bikes.',
    city: 'San Francisco',
    college: 'Caltech',
    interests: ['Jazz', 'Cycling', 'Distributed Systems', 'Espresso'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-023',
    userId: 'user-023',
    name: 'Amara Okafor',
    age: 24,
    photo: '/images/profiles/profile-23.svg',
    bio: 'Product manager and weekend DJ. Looking for someone who brings great energy to a farmers market.',
    city: 'Atlanta',
    college: 'Georgia Tech',
    interests: ['DJing', 'Farmers Markets', 'Travel', 'Pilates'],
    hasLikedDemoUser: true,
  },
  {
    id: 'profile-024',
    userId: 'user-024',
    name: 'Caleb Wright',
    age: 25,
    photo: '/images/profiles/profile-24.svg',
    bio: 'Environmental lawyer who spends every free weekend backpacking in the Sierras.',
    city: 'Sacramento',
    college: 'UC Davis',
    interests: ['Backpacking', 'Policy', 'Stargazing', 'Folk Music'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-025',
    userId: 'user-025',
    name: 'Naomi Cho',
    age: 22,
    photo: '/images/profiles/profile-25.svg',
    bio: 'Animator & indie game artist. I will sketch your portrait on a coffee napkin.',
    city: 'Los Angeles',
    college: 'USC',
    interests: ['Animation', 'Indie Games', 'Boba', 'Illustration'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-026',
    userId: 'user-026',
    name: 'Isaac Morales',
    age: 26,
    photo: '/images/profiles/profile-26.svg',
    bio: 'Astrophysics postdoc who loves salsa nights and obscure sci-fi paperbacks.',
    city: 'Pasadena',
    college: null,
    interests: ['Astronomy', 'Salsa', 'Reading', 'Espresso'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-027',
    userId: 'user-027',
    name: 'Freya Lindholm',
    age: 24,
    photo: '/images/profiles/profile-27.svg',
    bio: 'Interior stylist drawn to sunlit apartments, mid-century chairs, and long bike rides.',
    city: 'Minneapolis',
    college: 'University of Minnesota',
    interests: ['Interior Design', 'Cycling', 'Plants', 'Photography'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-028',
    userId: 'user-028',
    name: 'Rohan Deshmukh',
    age: 25,
    photo: '/images/profiles/profile-28.svg',
    bio: 'ML engineer trying to balance screen time with pickleball and weekend food crawls.',
    city: 'Seattle',
    college: 'Carnegie Mellon',
    interests: ['Pickleball', 'Robotics', 'Food Crawls', 'Cricket'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-029',
    userId: 'user-029',
    name: 'Clara Jensen',
    age: 23,
    photo: '/images/profiles/profile-29.svg',
    bio: 'Marine biologist happiest in a wetsuit or curled up with hot chocolate after rain.',
    city: 'Monterey',
    college: 'UC Santa Cruz',
    interests: ['Scuba Diving', 'Oceanography', 'Baking', 'Acoustic Guitar'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-030',
    userId: 'user-030',
    name: 'Samir Haddad',
    age: 26,
    photo: '/images/profiles/profile-30.svg',
    bio: 'Founder in ed-tech, lifelong chess player, and relentless seeker of crispy falafel.',
    city: 'New York',
    college: 'Cornell University',
    interests: ['EdTech', 'Chess', 'Cooking', 'Museums'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-031',
    userId: null,
    name: 'Ruby Vance',
    age: 22,
    photo: '/images/profiles/profile-31.svg',
    bio: 'Poet and barista crafting latte art that occasionally resembles actual animals.',
    city: 'Portland',
    college: 'Reed College',
    interests: ['Poetry', 'Latte Art', 'Thrifting', 'Indie Rock'],
    hasLikedDemoUser: false,
  },
  {
    id: 'profile-032',
    userId: null,
    name: 'Gavin Harper',
    age: 28,
    photo: '/images/profiles/profile-32.svg',
    bio: 'Architectural photographer and weekend carpenter building tiny bookshelves.',
    city: 'Denver',
    college: null,
    interests: ['Carpentry', 'Photography', 'Mountains', 'Jazz'],
    hasLikedDemoUser: false,
  },
];

export async function seedDatabase(client: PrismaClient = prisma): Promise<void> {
  // 1. Upsert Demo User and Demo User Profile
  await client.user.upsert({
    where: { id: DEMO_USER.id },
    update: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
    },
    create: {
      id: DEMO_USER.id,
      name: DEMO_USER.name,
      email: DEMO_USER.email,
    },
  });

  await client.profile.upsert({
    where: { id: DEMO_USER.profile.id },
    update: {
      userId: DEMO_USER.id,
      name: DEMO_USER.profile.name,
      age: DEMO_USER.profile.age,
      photo: DEMO_USER.profile.photo,
      bio: DEMO_USER.profile.bio,
      city: DEMO_USER.profile.city,
      college: DEMO_USER.profile.college,
      interests: DEMO_USER.profile.interests,
    },
    create: {
      id: DEMO_USER.profile.id,
      userId: DEMO_USER.id,
      name: DEMO_USER.profile.name,
      age: DEMO_USER.profile.age,
      photo: DEMO_USER.profile.photo,
      bio: DEMO_USER.profile.bio,
      city: DEMO_USER.profile.city,
      college: DEMO_USER.profile.college,
      interests: DEMO_USER.profile.interests,
    },
  });

  // 2. Upsert 32 Mock Profiles & optional User accounts
  for (const item of SEED_PROFILES) {
    if (item.userId) {
      await client.user.upsert({
        where: { id: item.userId },
        update: {
          name: item.name,
        },
        create: {
          id: item.userId,
          name: item.name,
          email: `${item.userId}@coy.demo`,
        },
      });
    }

    await client.profile.upsert({
      where: { id: item.id },
      update: {
        userId: item.userId,
        name: item.name,
        age: item.age,
        photo: item.photo,
        bio: item.bio,
        city: item.city,
        college: item.college,
        interests: item.interests,
      },
      create: {
        id: item.id,
        userId: item.userId,
        name: item.name,
        age: item.age,
        photo: item.photo,
        bio: item.bio,
        city: item.city,
        college: item.college,
        interests: item.interests,
      },
    });

    // 3. Seed incoming LIKEs on the demo user's profile (NEVER create pre-seeded matches)
    if (item.hasLikedDemoUser && item.userId) {
      await client.swipe.upsert({
        where: {
          swiperId_targetProfileId: {
            swiperId: item.userId,
            targetProfileId: DEMO_USER.profile.id,
          },
        },
        update: {
          action: SwipeAction.LIKE,
        },
        create: {
          swiperId: item.userId,
          targetProfileId: DEMO_USER.profile.id,
          action: SwipeAction.LIKE,
        },
      });
    }
  }
}

/**
 * Wipes everything the demo user has done (swipes, matches, chats, blocks, reports)
 * so the demo starts fresh. Profiles are re-created by seedDatabase afterwards.
 */
export async function resetDemoActivity(client: PrismaClient = prisma): Promise<void> {
  await client.report.deleteMany();
  await client.block.deleteMany();
  await client.message.deleteMany();
  await client.match.deleteMany();
  await client.swipe.deleteMany();
}

async function main() {
  const reset = process.argv.includes('--reset');
  console.log(
    reset ? 'Resetting demo activity and re-seeding...' : 'Seeding Coy Discover database...',
  );
  if (reset) {
    await resetDemoActivity(prisma);
  }
  await seedDatabase(prisma);
  const profileCount = await prisma.profile.count();
  const incomingLikesCount = await prisma.swipe.count({
    where: {
      targetProfileId: DEMO_USER.profile.id,
      action: SwipeAction.LIKE,
    },
  });
  console.log(
    `Seed complete: ${profileCount} total profiles (including demo user), ${incomingLikesCount} incoming likes on demo user (kept strictly private until mutual).`,
  );
}

if (require.main === module) {
  main()
    .catch((error) => {
      console.error('Error seeding database:', error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
