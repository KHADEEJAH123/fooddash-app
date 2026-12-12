const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

if (process.env.NODE_ENV !== 'production') { require('dotenv').config({ path: '../.env', override: true }); };

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const force = process.argv.includes('--force');
  const existingUsers = await prisma.user.count();
  if (!force && existingUsers > 0) {
    console.log(`Database already has ${existingUsers} users; skipping seed (pass --force to reset).`);
    return;
  }

  console.log('🌱 Seeding database with expanded data...');

  // Clear in FK order
  await prisma.review.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.deliveryAssignment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.deliveryAddress.deleteMany();
  await prisma.foodItem.deleteMany();
  await prisma.foodCategory.deleteMany();
  await prisma.restaurantAdminProfile.deleteMany();
  await prisma.riderProfile.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.platformSetting.deleteMany();
  await prisma.taxConfiguration.deleteMany();
  await prisma.user.deleteMany();

  const hash = async (pw) => bcrypt.hash(pw, 10);

  // â”€â”€ Super Admin â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await prisma.user.create({
    data: { email: 'admin@foodapp.com', passwordHash: await hash('Admin@123'), firstName: 'Super', lastName: 'Admin', phone: '5550000001', role: 'SUPER_ADMIN' }
  });

  // â”€â”€ Restaurant helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  async function createRestaurant({ adminEmail, adminFirstName, adminLastName, adminPhone, restaurant, categories }) {
    const admin = await prisma.user.create({
      data: { email: adminEmail, passwordHash: await hash('Restaurant@123'), firstName: adminFirstName, lastName: adminLastName, phone: adminPhone, role: 'RESTAURANT_ADMIN' }
    });
    const r = await prisma.restaurant.create({ data: { ...restaurant, ownerId: admin.id } });
    await prisma.restaurantAdminProfile.create({ data: { userId: admin.id, restaurantId: r.id } });
    for (const cat of categories) {
      const { items, ...catData } = cat;
      const c = await prisma.foodCategory.create({ data: { ...catData, restaurantId: r.id } });
      if (items?.length) {
        await prisma.foodItem.createMany({ data: items.map(i => ({ ...i, categoryId: c.id, restaurantId: r.id })) });
      }
    }
    return r;
  }

  // â”€â”€ Restaurant 1: Burger Palace â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await createRestaurant({
    adminEmail: 'owner@burgerpalace.com', adminFirstName: 'John', adminLastName: 'Burger', adminPhone: '5551001001',
    restaurant: { name: 'Burger Palace', description: 'Home of the legendary smash burger. Fresh, never frozen, always delicious.', cuisineType: 'American', imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800', address: '123 Main Street', city: 'Springfield', phone: '5551001001', email: 'info@burgerpalace.com', isActive: true, isApproved: true, openingTime: '10:00', closingTime: '22:00', minOrderAmount: 10.00 },
    categories: [
      { name: 'Signature Burgers', sortOrder: 1, items: [
        { name: 'Classic Smash Burger', description: 'Double smashed patty, American cheese, pickles, house sauce', price: 12.99, imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400' },
        { name: 'BBQ Bacon Burger', description: 'Beef patty, crispy bacon, cheddar, smoky BBQ sauce, coleslaw', price: 14.99, imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400' },
        { name: 'Mushroom Swiss Burger', description: 'Beef patty, sautÃ©ed mushrooms, Swiss cheese, garlic aioli', price: 13.99 },
        { name: 'Spicy JalapeÃ±o Burger', description: 'Double patty, pepper jack cheese, fresh jalapeÃ±os, chipotle mayo', price: 13.99 },
        { name: 'Crispy Chicken Sandwich', description: 'Buttermilk fried chicken, pickles, honey mustard on brioche', price: 11.99 },
        { name: 'Veggie Smash Burger', description: 'Plant-based patty, avocado, tomato, lettuce, vegan sauce', price: 12.49 },
      ]},
      { name: 'Sides', sortOrder: 2, items: [
        { name: 'Seasoned Fries', description: 'Golden crispy fries with our signature seasoning blend', price: 3.99, imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400' },
        { name: 'Onion Rings', description: 'Beer-battered onion rings served with ranch dipping sauce', price: 4.99 },
        { name: 'Loaded Fries', description: 'Fries topped with cheese sauce, bacon bits, and sour cream', price: 6.99 },
        { name: 'Mac & Cheese Bites', description: 'Crispy fried mac and cheese bites, 6 pieces', price: 5.99 },
      ]},
      { name: 'Drinks & Shakes', sortOrder: 3, items: [
        { name: 'Chocolate Milkshake', description: 'Thick and creamy hand-spun chocolate milkshake', price: 5.99 },
        { name: 'Vanilla Milkshake', description: 'Classic hand-spun vanilla bean milkshake', price: 5.99 },
        { name: 'Strawberry Milkshake', description: 'Fresh strawberry hand-spun milkshake', price: 5.99 },
        { name: 'Craft Lemonade', description: 'Fresh-squeezed lemonade with mint', price: 3.49 },
      ]},
    ]
  });

  // â”€â”€ Restaurant 2: Sushi Garden â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await createRestaurant({
    adminEmail: 'owner@sushigarden.com', adminFirstName: 'Yuki', adminLastName: 'Tanaka', adminPhone: '5551002002',
    restaurant: { name: 'Sushi Garden', description: 'Authentic Japanese cuisine crafted with the freshest premium ingredients.', cuisineType: 'Japanese', imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800', address: '456 Oak Avenue', city: 'Springfield', phone: '5551002002', email: 'info@sushigarden.com', isActive: true, isApproved: true, openingTime: '11:00', closingTime: '21:30', minOrderAmount: 15.00 },
    categories: [
      { name: 'Signature Rolls', sortOrder: 1, items: [
        { name: 'Dragon Roll', description: 'Shrimp tempura, avocado, cucumber topped with unagi and unagi sauce', price: 16.99, imageUrl: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400' },
        { name: 'Spicy Tuna Roll', description: 'Fresh tuna, spicy mayo, cucumber, sesame seeds, scallion', price: 14.99 },
        { name: 'Rainbow Roll', description: 'California roll base topped with assorted premium sashimi', price: 18.99 },
        { name: 'Volcano Roll', description: 'Spicy crab inside, baked scallop on top with eel sauce', price: 17.99 },
        { name: 'Caterpillar Roll', description: 'Eel and cucumber inside, avocado on top', price: 16.49 },
        { name: 'Philadelphia Roll', description: 'Smoked salmon, cream cheese, cucumber', price: 13.99 },
      ]},
      { name: 'Sashimi & Nigiri', sortOrder: 2, items: [
        { name: 'Salmon Sashimi (5 pcs)', description: 'Premium Atlantic salmon, thinly sliced, served with wasabi and ginger', price: 15.99 },
        { name: 'Tuna Sashimi (5 pcs)', description: 'Premium bluefin tuna, expertly cut', price: 17.99 },
        { name: 'Salmon Nigiri (2 pcs)', description: 'Hand-pressed sushi rice topped with fresh salmon', price: 7.99 },
        { name: 'Tuna Nigiri (2 pcs)', description: 'Hand-pressed sushi rice topped with fresh tuna', price: 8.99 },
      ]},
      { name: 'Starters & Sides', sortOrder: 3, items: [
        { name: 'Miso Soup', description: 'Traditional dashi miso with tofu, wakame seaweed and scallion', price: 3.49 },
        { name: 'Edamame', description: 'Steamed salted soybeans, lightly seasoned', price: 4.49 },
        { name: 'Gyoza (6 pcs)', description: 'Pan-fried pork and vegetable dumplings with ponzu sauce', price: 8.99 },
        { name: 'Takoyaki (6 pcs)', description: 'Octopus balls topped with mayo, bonito flakes, okonomiyaki sauce', price: 9.49 },
        { name: 'Green Tea Ice Cream', description: 'Premium matcha green tea ice cream, 2 scoops', price: 5.49 },
      ]},
    ]
  });

  // â”€â”€ Restaurant 3: Bella Italia â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await createRestaurant({
    adminEmail: 'owner@bellaitalia.com', adminFirstName: 'Marco', adminLastName: 'Rossi', adminPhone: '5551003003',
    restaurant: { name: 'Bella Italia', description: 'Authentic Italian classics made with imported ingredients and generations of love.', cuisineType: 'Italian', imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800', address: '789 Vine Street', city: 'Springfield', phone: '5551003003', email: 'info@bellaitalia.com', isActive: true, isApproved: true, openingTime: '11:30', closingTime: '22:30', minOrderAmount: 15.00 },
    categories: [
      { name: 'Pizza', sortOrder: 1, items: [
        { name: 'Margherita', description: 'San Marzano tomato, fresh mozzarella di bufala, basil, extra virgin olive oil', price: 14.99, imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400' },
        { name: 'Pepperoni Classico', description: 'Tomato base, mozzarella, generous pepperoni, fresh basil', price: 15.99 },
        { name: 'Quattro Stagioni', description: 'Four seasons pizza: artichokes, mushrooms, ham, olives', price: 17.99 },
        { name: 'Diavola', description: 'Spicy salami, Calabrian chili, mozzarella, tomato', price: 16.99 },
        { name: 'Vegetariana', description: 'Grilled vegetables, burrata, pesto, sun-dried tomatoes', price: 15.49 },
      ]},
      { name: 'Pasta', sortOrder: 2, items: [
        { name: 'Spaghetti Carbonara', description: 'Spaghetti, guanciale, egg yolk, Pecorino Romano, black pepper', price: 16.99, imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400' },
        { name: 'Penne Arrabbiata', description: 'Penne with spicy tomato sauce, garlic, fresh basil', price: 13.99 },
        { name: 'Fettuccine Alfredo', description: 'Fresh fettuccine, Parmigiano-Reggiano cream sauce', price: 15.99 },
        { name: 'Lasagna al Forno', description: 'Classic baked lasagna with Bolognese and bÃ©chamel', price: 17.99 },
        { name: 'Rigatoni Amatriciana', description: 'Rigatoni, guanciale, tomato, Pecorino, black pepper', price: 15.49 },
      ]},
      { name: 'Starters & Desserts', sortOrder: 3, items: [
        { name: 'Bruschetta al Pomodoro', description: 'Toasted bread, heirloom tomatoes, basil, garlic, olive oil', price: 7.99 },
        { name: 'Burrata e Prosciutto', description: 'Fresh burrata, San Daniele prosciutto, arugula, truffle oil', price: 13.99 },
        { name: 'Tiramisu', description: 'Classic tiramisu with espresso, mascarpone, Savoiardi, cocoa', price: 7.99 },
        { name: 'Panna Cotta', description: 'Vanilla panna cotta with fresh strawberry coulis', price: 6.99 },
      ]},
    ]
  });

  // â”€â”€ Restaurant 4: Spice Route â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await createRestaurant({
    adminEmail: 'owner@spiceroute.com', adminFirstName: 'Priya', adminLastName: 'Sharma', adminPhone: '5551004004',
    restaurant: { name: 'Spice Route', description: 'Bold Indian flavours cooked with aromatic spices and traditional recipes.', cuisineType: 'Indian', imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800', address: '321 Curry Lane', city: 'Springfield', phone: '5551004004', email: 'info@spiceroute.com', isActive: true, isApproved: true, openingTime: '12:00', closingTime: '22:00', minOrderAmount: 12.00 },
    categories: [
      { name: 'Mains', sortOrder: 1, items: [
        { name: 'Butter Chicken', description: 'Tender chicken in a rich, creamy tomato-cashew gravy. A classic.', price: 16.99, imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400' },
        { name: 'Lamb Rogan Josh', description: 'Slow-cooked lamb in Kashmiri spices, aromatic onion gravy', price: 18.99 },
        { name: 'Palak Paneer', description: 'Creamy spinach sauce with hand-made cottage cheese cubes', price: 14.99 },
        { name: 'Chicken Tikka Masala', description: 'Tandoor-grilled chicken in spiced tomato cream sauce', price: 16.99 },
        { name: 'Dal Makhani', description: 'Slow-cooked black lentils, butter, cream, smoked overnight', price: 13.99 },
        { name: 'Prawn Masala', description: 'Jumbo prawns in fiery coastal masala sauce', price: 19.99 },
      ]},
      { name: 'Breads & Rice', sortOrder: 2, items: [
        { name: 'Garlic Naan', description: 'Leavened bread baked in tandoor with garlic and butter', price: 3.99 },
        { name: 'Cheese Naan', description: 'Stuffed naan with spiced paneer and herbs', price: 4.99 },
        { name: 'Lamb Biryani', description: 'Fragrant basmati rice layered with spiced lamb, saffron, fried onions', price: 19.99 },
        { name: 'Vegetable Biryani', description: 'Aromatic saffron rice with seasonal vegetables and whole spices', price: 15.99 },
      ]},
      { name: 'Starters & Drinks', sortOrder: 3, items: [
        { name: 'Samosa (2 pcs)', description: 'Crispy pastry filled with spiced potatoes and peas', price: 5.99 },
        { name: 'Chicken 65', description: 'Crispy spiced chicken bites with curry leaves and chilli', price: 10.99 },
        { name: 'Mango Lassi', description: 'Refreshing yogurt drink blended with Alphonso mango', price: 4.99 },
        { name: 'Masala Chai', description: 'Spiced Indian tea with ginger, cardamom, cinnamon', price: 2.99 },
      ]},
    ]
  });

  // â”€â”€ Restaurant 5: Dragon Palace â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await createRestaurant({
    adminEmail: 'owner@dragonpalace.com', adminFirstName: 'Wei', adminLastName: 'Chen', adminPhone: '5551005005',
    restaurant: { name: 'Dragon Palace', description: 'Authentic Chinese dim sum and wok cuisine straight from Hong Kong.', cuisineType: 'Chinese', imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800', address: '555 Lotus Boulevard', city: 'Springfield', phone: '5551005005', email: 'info@dragonpalace.com', isActive: true, isApproved: true, openingTime: '10:30', closingTime: '21:30', minOrderAmount: 12.00 },
    categories: [
      { name: 'Dim Sum', sortOrder: 1, items: [
        { name: 'Har Gow (4 pcs)', description: 'Steamed crystal shrimp dumplings in thin rice flour wrapper', price: 8.99, imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400' },
        { name: 'Siu Mai (4 pcs)', description: 'Open-topped dumplings with pork, shrimp and shiitake mushroom', price: 8.99 },
        { name: 'Char Siu Bao (3 pcs)', description: 'Fluffy steamed buns filled with BBQ pork', price: 7.99 },
        { name: 'Cheung Fun (Shrimp)', description: 'Silky rice noodle rolls filled with fresh shrimp', price: 9.49 },
        { name: 'Turnip Cake', description: 'Pan-fried radish cake with scallions and XO sauce', price: 7.49 },
      ]},
      { name: 'Wok Dishes', sortOrder: 2, items: [
        { name: 'Kung Pao Chicken', description: 'Stir-fried chicken with Sichuan peppercorns, dried chilli, peanuts', price: 14.99 },
        { name: 'Beef and Broccoli', description: 'Tender beef slices with broccoli in oyster sauce', price: 15.99 },
        { name: 'Mapo Tofu', description: 'Silken tofu in spicy Sichuan bean paste sauce with minced pork', price: 13.49 },
        { name: 'Sweet & Sour Pork', description: 'Crispy pork with bell peppers, pineapple, tangy sauce', price: 14.99 },
        { name: 'Egg Fried Rice', description: 'Wok-tossed jasmine rice with eggs, scallions, light soy', price: 8.99 },
        { name: 'Chow Mein', description: 'Stir-fried egg noodles with chicken, vegetables, oyster sauce', price: 13.99 },
      ]},
      { name: 'Soups & Desserts', sortOrder: 3, items: [
        { name: 'Hot and Sour Soup', description: 'Classic tofu, bamboo shoot, wood ear mushroom soup', price: 6.99 },
        { name: 'Wonton Soup', description: 'Handmade pork and shrimp wontons in clear broth', price: 7.99 },
        { name: 'Mango Pudding', description: 'Chilled silky Alphonso mango pudding with fresh mango', price: 5.49 },
        { name: 'Sesame Balls (3 pcs)', description: 'Fried glutinous rice balls filled with lotus paste', price: 5.99 },
      ]},
    ]
  });

  // â”€â”€ Customers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const customers = [];
  for (const [i, [fn, ln, ph]] of [['Alice','Johnson','5550001001'],['Bob','Smith','5550001002'],['Carol','Williams','5550001003'],['David','Brown','5550001004']].entries()) {
    const u = await prisma.user.create({
      data: { email: `customer${i+1}@test.com`, passwordHash: await hash('Customer@123'), firstName: fn, lastName: ln, phone: ph, role: 'CUSTOMER' }
    });
    const cp = await prisma.customerProfile.create({ data: { userId: u.id } });
    customers.push({ user: u, profile: cp });
  }

  // â”€â”€ Addresses â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await prisma.deliveryAddress.createMany({
    data: [
      { customerId: customers[0].profile.id, label: 'Home', street: '789 Elm Street', city: 'Springfield', state: 'IL', zipCode: '62701', isDefault: true },
      { customerId: customers[0].profile.id, label: 'Work', street: '100 Business Park', city: 'Springfield', state: 'IL', zipCode: '62702' },
      { customerId: customers[1].profile.id, label: 'Home', street: '321 Pine Road', city: 'Springfield', state: 'IL', zipCode: '62703', isDefault: true },
      { customerId: customers[2].profile.id, label: 'Home', street: '456 Maple Ave', city: 'Springfield', state: 'IL', zipCode: '62704', isDefault: true },
      { customerId: customers[3].profile.id, label: 'Home', street: '123 Oak Drive', city: 'Springfield', state: 'IL', zipCode: '62705', isDefault: true },
    ]
  });

  // Update default address for customer 1
  const a1 = await prisma.deliveryAddress.findFirst({ where: { customerId: customers[0].profile.id, isDefault: true } });
  await prisma.customerProfile.update({ where: { id: customers[0].profile.id }, data: { defaultAddressId: a1.id } });

  // â”€â”€ Riders â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  for (const [fn, ln, ph, vt, lic] of [['Carlos','Rivera','5550002001','Motorcycle','MC-001-SPR'],['Diana','Lee','5550002002','Bicycle','BC-002-SPR'],['Ahmed','Hassan','5550002003','Scooter','SC-003-SPR']]) {
    await prisma.user.create({
      data: { email: `${fn.toLowerCase()}@rider.com`, passwordHash: await hash('Rider@123'), firstName: fn, lastName: ln, phone: ph, role: 'RIDER', riderProfile: { create: { vehicleType: vt, licenseNumber: lic, isAvailable: true } } }
    });
  }

  // â”€â”€ Coupons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await prisma.coupon.createMany({
    data: [
      { code: 'SAVE10', type: 'PERCENTAGE', value: 10.00, minOrderAmount: 15.00, maxUses: 500, isActive: true },
      { code: 'FLAT5', type: 'FIXED', value: 5.00, minOrderAmount: 20.00, maxUses: 200, isActive: true },
      { code: 'WELCOME20', type: 'PERCENTAGE', value: 20.00, minOrderAmount: 0.00, maxUses: 1000, expiresAt: new Date(Date.now() + 30*24*60*60*1000), isActive: true },
      { code: 'DINNER15', type: 'PERCENTAGE', value: 15.00, minOrderAmount: 25.00, maxUses: 300, isActive: true },
      { code: 'FREEDELIVERY', type: 'FIXED', value: 2.99, minOrderAmount: 10.00, maxUses: 1000, isActive: true },
    ]
  });

  // â”€â”€ Platform Settings â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  await prisma.platformSetting.createMany({
    data: [
      { key: 'delivery_fee', value: '2.99' },
      { key: 'tax_rate', value: '0.10' },
      { key: 'min_order_amount', value: '10.00' },
      { key: 'free_delivery_threshold', value: '30.00' },
      { key: 'platform_name', value: 'FoodDash' },
      { key: 'support_email', value: 'support@fooddash.com' },
    ]
  });
  await prisma.taxConfiguration.create({ data: { rate: 0.10, isActive: true } });

  // â”€â”€ Sample Orders â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const restaurants = await prisma.restaurant.findMany({ include: { items: { take: 2 } } });
  const addr1 = await prisma.deliveryAddress.findFirst({ where: { customerId: customers[0].profile.id } });
  const rider1 = await prisma.riderProfile.findFirst();

  // Delivered order
  const o1 = await prisma.order.create({
    data: {
      customerId: customers[0].user.id,
      restaurantId: restaurants[0].id,
      status: 'DELIVERED',
      deliveryAddressId: addr1.id,
      subtotal: 27.98,
      deliveryFee: 2.99,
      taxAmount: 2.80,
      discountAmount: 0,
      totalAmount: 33.77,
      paymentMethod: 'CARD',
      paymentStatus: 'PAID',
      items: { create: restaurants[0].items.map(i => ({ foodItemId: i.id, name: i.name, price: i.price, quantity: 1 })) },
      payment: { create: { amount: 33.77, method: 'CARD', status: 'PAID', transactionRef: 'SIM-' + Date.now() } },
    }
  });
  await prisma.deliveryAssignment.create({ data: { orderId: o1.id, riderId: rider1.id, acceptedAt: new Date(Date.now()-3600000), pickedUpAt: new Date(Date.now()-2400000), deliveredAt: new Date(Date.now()-1800000), status: 'DELIVERED' } });
  await prisma.review.create({ data: { customerId: customers[0].user.id, restaurantId: restaurants[0].id, orderId: o1.id, rating: 5, comment: 'Absolutely delicious! Fast delivery too.' } });

  // Pending order
  const addr2 = await prisma.deliveryAddress.findFirst({ where: { customerId: customers[1].profile.id } });
  await prisma.order.create({
    data: {
      customerId: customers[1].user.id,
      restaurantId: restaurants[1].id,
      status: 'PENDING',
      deliveryAddressId: addr2.id,
      subtotal: 32.98,
      deliveryFee: 0,
      taxAmount: 3.30,
      discountAmount: 0,
      totalAmount: 36.28,
      paymentMethod: 'CASH',
      paymentStatus: 'PENDING',
      items: { create: [{ foodItemId: restaurants[1].items[0].id, name: restaurants[1].items[0].name, price: restaurants[1].items[0].price, quantity: 2 }] },
      payment: { create: { amount: 36.28, method: 'CASH', status: 'PENDING' } },
    }
  });

  // Preparing order
  const addr3 = await prisma.deliveryAddress.findFirst({ where: { customerId: customers[2].profile.id } });
  const r2 = restaurants[2];
  await prisma.order.create({
    data: {
      customerId: customers[2].user.id,
      restaurantId: r2.id,
      status: 'PREPARING',
      deliveryAddressId: addr3.id,
      subtotal: 31.98,
      deliveryFee: 2.99,
      taxAmount: 3.20,
      discountAmount: 0,
      totalAmount: 38.17,
      paymentMethod: 'CARD',
      paymentStatus: 'PAID',
      items: { create: r2.items.map(i => ({ foodItemId: i.id, name: i.name, price: i.price, quantity: 1 })) },
      payment: { create: { amount: 38.17, method: 'CARD', status: 'PAID', transactionRef: 'SIM-' + (Date.now()+1) } },
    }
  });

  const counts = {
    users: await prisma.user.count(),
    restaurants: await prisma.restaurant.count(),
    foodItems: await prisma.foodItem.count(),
    categories: await prisma.foodCategory.count(),
    orders: await prisma.order.count(),
    coupons: await prisma.coupon.count(),
    riders: await prisma.riderProfile.count(),
    customers: await prisma.customerProfile.count(),
  };

  console.log('âœ… Seed complete:', counts);
  console.log('\nðŸ“‹ Demo credentials:');
  console.log('  Super Admin:     admin@foodapp.com         / Admin@123');
  console.log('  Customer 1:      customer1@test.com        / Customer@123');
  console.log('  Customer 2:      customer2@test.com        / Customer@123');
  console.log('  Customer 3:      customer3@test.com        / Customer@123');
  console.log('  Customer 4:      customer4@test.com        / Customer@123');
  console.log('  Burger Palace:   owner@burgerpalace.com    / Restaurant@123');
  console.log('  Sushi Garden:    owner@sushigarden.com     / Restaurant@123');
  console.log('  Bella Italia:    owner@bellaitalia.com     / Restaurant@123');
  console.log('  Spice Route:     owner@spiceroute.com      / Restaurant@123');
  console.log('  Dragon Palace:   owner@dragonpalace.com    / Restaurant@123');
  console.log('  Rider Carlos:    carlos@rider.com          / Rider@123');
  console.log('  Rider Diana:     diana@rider.com           / Rider@123');
  console.log('  Rider Ahmed:     ahmed@rider.com           / Rider@123');
  console.log('\nðŸŽ« Coupons: SAVE10, FLAT5, WELCOME20, DINNER15, FREEDELIVERY');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => { pool.end(); });
