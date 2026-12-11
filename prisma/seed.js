const { PrismaClient } = require('../backend/node_modules/.prisma/client');
const { PrismaPg } = require('../backend/node_modules/@prisma/adapter-pg');
const { Pool } = require('../backend/node_modules/pg');
const bcrypt = require('../backend/node_modules/bcryptjs');

require('../backend/node_modules/dotenv').config({ path: '../.env', override: true });

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data (ordered to respect foreign keys)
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

  const saltRounds = 12;

  // ── Super Admin ──────────────────────────────────────────────
  const superAdmin = await prisma.user.create({
    data: {
      email: 'admin@foodapp.com',
      passwordHash: await bcrypt.hash('Admin@123', saltRounds),
      firstName: 'Super',
      lastName: 'Admin',
      phone: '5550000001',
      role: 'SUPER_ADMIN',
    },
  });

  // ── Restaurant Admin 1 + Restaurant ──────────────────────────
  const restAdmin1 = await prisma.user.create({
    data: {
      email: 'owner@burgerpalace.com',
      passwordHash: await bcrypt.hash('Restaurant@123', saltRounds),
      firstName: 'John',
      lastName: 'Burger',
      phone: '5550000002',
      role: 'RESTAURANT_ADMIN',
    },
  });

  const burgerPalace = await prisma.restaurant.create({
    data: {
      name: 'Burger Palace',
      description: 'Home of the legendary smash burger. Fresh, never frozen.',
      cuisineType: 'American',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
      address: '123 Main Street',
      city: 'Springfield',
      phone: '5551001001',
      email: 'info@burgerpalace.com',
      isActive: true,
      isApproved: true,
      openingTime: '10:00',
      closingTime: '22:00',
      minOrderAmount: 10.00,
      ownerId: restAdmin1.id,
    },
  });

  await prisma.restaurantAdminProfile.create({
    data: { userId: restAdmin1.id, restaurantId: burgerPalace.id },
  });

  // ── Restaurant Admin 2 + Restaurant ──────────────────────────
  const restAdmin2 = await prisma.user.create({
    data: {
      email: 'owner@sushigarden.com',
      passwordHash: await bcrypt.hash('Restaurant@123', saltRounds),
      firstName: 'Yuki',
      lastName: 'Tanaka',
      phone: '5550000003',
      role: 'RESTAURANT_ADMIN',
    },
  });

  const sushiGarden = await prisma.restaurant.create({
    data: {
      name: 'Sushi Garden',
      description: 'Authentic Japanese cuisine with the freshest ingredients.',
      cuisineType: 'Japanese',
      imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800',
      address: '456 Oak Avenue',
      city: 'Springfield',
      phone: '5551002002',
      email: 'info@sushigarden.com',
      isActive: true,
      isApproved: true,
      openingTime: '11:00',
      closingTime: '21:00',
      minOrderAmount: 15.00,
      ownerId: restAdmin2.id,
    },
  });

  await prisma.restaurantAdminProfile.create({
    data: { userId: restAdmin2.id, restaurantId: sushiGarden.id },
  });

  // ── Burger Palace Menu ────────────────────────────────────────
  const burgersCategory = await prisma.foodCategory.create({
    data: { name: 'Burgers', description: 'Hand-crafted smash burgers', restaurantId: burgerPalace.id, sortOrder: 1 },
  });
  const sidesCategory = await prisma.foodCategory.create({
    data: { name: 'Sides & Drinks', description: 'Fries, onion rings and beverages', restaurantId: burgerPalace.id, sortOrder: 2 },
  });

  await prisma.foodItem.createMany({
    data: [
      { name: 'Classic Smash Burger', description: 'Double smashed patty, American cheese, pickles, special sauce', price: 12.99, categoryId: burgersCategory.id, restaurantId: burgerPalace.id, imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400' },
      { name: 'BBQ Bacon Burger', description: 'Smashed patty, crispy bacon, cheddar, BBQ sauce, coleslaw', price: 14.99, categoryId: burgersCategory.id, restaurantId: burgerPalace.id, imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400' },
      { name: 'Mushroom Swiss Burger', description: 'Beef patty, sautéed mushrooms, Swiss cheese, garlic aioli', price: 13.99, categoryId: burgersCategory.id, restaurantId: burgerPalace.id, imageUrl: 'https://images.unsplash.com/photo-1540914124281-342587941389?w=400' },
      { name: 'Spicy Jalapeño Burger', description: 'Double patty, pepper jack, fresh jalapeños, chipotle mayo', price: 13.99, categoryId: burgersCategory.id, restaurantId: burgerPalace.id },
      { name: 'Crispy Chicken Burger', description: 'Buttermilk fried chicken, pickles, honey mustard', price: 11.99, categoryId: burgersCategory.id, restaurantId: burgerPalace.id },
      { name: 'Seasoned Fries', description: 'Golden crispy fries with our signature seasoning', price: 3.99, categoryId: sidesCategory.id, restaurantId: burgerPalace.id },
      { name: 'Onion Rings', description: 'Beer-battered onion rings with ranch dip', price: 4.99, categoryId: sidesCategory.id, restaurantId: burgerPalace.id },
      { name: 'Chocolate Milkshake', description: 'Thick and creamy hand-spun milkshake', price: 5.99, categoryId: sidesCategory.id, restaurantId: burgerPalace.id },
    ],
  });

  // ── Sushi Garden Menu ─────────────────────────────────────────
  const rollsCategory = await prisma.foodCategory.create({
    data: { name: 'Signature Rolls', description: "Chef's special maki rolls", restaurantId: sushiGarden.id, sortOrder: 1 },
  });
  const sashimiCategory = await prisma.foodCategory.create({
    data: { name: 'Sashimi & Nigiri', description: 'Premium sliced fish and nigiri', restaurantId: sushiGarden.id, sortOrder: 2 },
  });
  const sidesJpCategory = await prisma.foodCategory.create({
    data: { name: 'Sides & Drinks', description: 'Miso soup, edamame and more', restaurantId: sushiGarden.id, sortOrder: 3 },
  });

  await prisma.foodItem.createMany({
    data: [
      { name: 'Dragon Roll', description: 'Shrimp tempura, avocado, unagi sauce', price: 16.99, categoryId: rollsCategory.id, restaurantId: sushiGarden.id, imageUrl: 'https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400' },
      { name: 'Spicy Tuna Roll', description: 'Fresh tuna, spicy mayo, cucumber, sesame', price: 14.99, categoryId: rollsCategory.id, restaurantId: sushiGarden.id },
      { name: 'Rainbow Roll', description: 'California roll topped with assorted sashimi', price: 18.99, categoryId: rollsCategory.id, restaurantId: sushiGarden.id },
      { name: 'Salmon Sashimi (5 pcs)', description: 'Premium Atlantic salmon, thinly sliced', price: 15.99, categoryId: sashimiCategory.id, restaurantId: sushiGarden.id },
      { name: 'Miso Soup', description: 'Traditional dashi miso with tofu and wakame', price: 3.49, categoryId: sidesJpCategory.id, restaurantId: sushiGarden.id },
      { name: 'Edamame', description: 'Steamed salted soybeans', price: 4.49, categoryId: sidesJpCategory.id, restaurantId: sushiGarden.id },
    ],
  });

  // ── Customers ─────────────────────────────────────────────────
  const customer1 = await prisma.user.create({
    data: {
      email: 'customer1@test.com',
      passwordHash: await bcrypt.hash('Customer@123', saltRounds),
      firstName: 'Alice',
      lastName: 'Johnson',
      phone: '5550001001',
      role: 'CUSTOMER',
    },
  });
  const cp1 = await prisma.customerProfile.create({ data: { userId: customer1.id } });

  const customer2 = await prisma.user.create({
    data: {
      email: 'customer2@test.com',
      passwordHash: await bcrypt.hash('Customer@123', saltRounds),
      firstName: 'Bob',
      lastName: 'Smith',
      phone: '5550001002',
      role: 'CUSTOMER',
    },
  });
  const cp2 = await prisma.customerProfile.create({ data: { userId: customer2.id } });

  // ── Delivery Addresses ────────────────────────────────────────
  const addr1 = await prisma.deliveryAddress.create({
    data: { customerId: cp1.id, label: 'Home', street: '789 Elm Street', city: 'Springfield', state: 'IL', zipCode: '62701', isDefault: true },
  });
  await prisma.deliveryAddress.create({
    data: { customerId: cp1.id, label: 'Work', street: '100 Business Park', city: 'Springfield', state: 'IL', zipCode: '62702' },
  });
  await prisma.deliveryAddress.create({
    data: { customerId: cp2.id, label: 'Home', street: '321 Pine Road', city: 'Springfield', state: 'IL', zipCode: '62703', isDefault: true },
  });

  await prisma.customerProfile.update({ where: { id: cp1.id }, data: { defaultAddressId: addr1.id } });

  // ── Riders ────────────────────────────────────────────────────
  const rider1 = await prisma.user.create({
    data: {
      email: 'rider1@test.com',
      passwordHash: await bcrypt.hash('Rider@123', saltRounds),
      firstName: 'Carlos',
      lastName: 'Rivera',
      phone: '5550002001',
      role: 'RIDER',
      riderProfile: { create: { vehicleType: 'Motorcycle', licenseNumber: 'MC-001-SPR', isAvailable: true } },
    },
  });

  await prisma.user.create({
    data: {
      email: 'rider2@test.com',
      passwordHash: await bcrypt.hash('Rider@123', saltRounds),
      firstName: 'Diana',
      lastName: 'Lee',
      phone: '5550002002',
      role: 'RIDER',
      riderProfile: { create: { vehicleType: 'Bicycle', licenseNumber: 'BC-002-SPR', isAvailable: true } },
    },
  });

  // ── Coupons ───────────────────────────────────────────────────
  await prisma.coupon.createMany({
    data: [
      { code: 'SAVE10', type: 'PERCENTAGE', value: 10.00, minOrderAmount: 15.00, maxUses: 100, isActive: true },
      { code: 'FLAT5', type: 'FIXED', value: 5.00, minOrderAmount: 20.00, maxUses: 50, isActive: true },
      { code: 'WELCOME20', type: 'PERCENTAGE', value: 20.00, minOrderAmount: 0.00, maxUses: 1000, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), isActive: true },
    ],
  });

  // ── Platform Settings ─────────────────────────────────────────
  await prisma.platformSetting.createMany({
    data: [
      { key: 'delivery_fee', value: '2.99' },
      { key: 'tax_rate', value: '0.10' },
      { key: 'min_order_amount', value: '10.00' },
      { key: 'free_delivery_threshold', value: '30.00' },
    ],
  });

  // ── Tax Configuration ─────────────────────────────────────────
  await prisma.taxConfiguration.create({ data: { rate: 0.10, isActive: true } });

  // ── Sample Orders ─────────────────────────────────────────────
  const riderProfile = await prisma.riderProfile.findFirst({ where: { userId: rider1.id } });

  const burgerItems = await prisma.foodItem.findMany({ where: { restaurantId: burgerPalace.id }, take: 2 });

  const deliveredOrder = await prisma.order.create({
    data: {
      customerId: customer1.id,
      restaurantId: burgerPalace.id,
      status: 'DELIVERED',
      deliveryAddressId: addr1.id,
      subtotal: 26.98,
      deliveryFee: 2.99,
      taxAmount: 2.70,
      discountAmount: 0.00,
      totalAmount: 32.67,
      paymentMethod: 'CARD',
      paymentStatus: 'PAID',
      items: {
        create: burgerItems.map(item => ({
          foodItemId: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
        })),
      },
      payment: {
        create: {
          amount: 32.67,
          method: 'CARD',
          status: 'PAID',
          transactionRef: 'SIM-' + Date.now(),
        },
      },
    },
  });

  await prisma.deliveryAssignment.create({
    data: {
      orderId: deliveredOrder.id,
      riderId: riderProfile.id,
      acceptedAt: new Date(Date.now() - 3600000),
      pickedUpAt: new Date(Date.now() - 2400000),
      deliveredAt: new Date(Date.now() - 1800000),
      status: 'DELIVERED',
    },
  });

  await prisma.review.create({
    data: {
      customerId: customer1.id,
      restaurantId: burgerPalace.id,
      orderId: deliveredOrder.id,
      rating: 5,
      comment: 'Amazing burgers! Will definitely order again.',
    },
  });

  // Pending order
  const cp2Address = await prisma.deliveryAddress.findFirst({ where: { customerId: cp2.id } });
  const firstSushiItem = await prisma.foodItem.findFirst({ where: { restaurantId: sushiGarden.id } });

  await prisma.order.create({
    data: {
      customerId: customer2.id,
      restaurantId: sushiGarden.id,
      status: 'PENDING',
      deliveryAddressId: cp2Address.id,
      subtotal: 31.98,
      deliveryFee: 0.00,
      taxAmount: 3.20,
      discountAmount: 0.00,
      totalAmount: 35.18,
      paymentMethod: 'CASH',
      paymentStatus: 'PENDING',
      items: {
        create: [
          { foodItemId: firstSushiItem.id, name: 'Dragon Roll', price: 16.99, quantity: 1 },
        ],
      },
      payment: {
        create: { amount: 35.18, method: 'CASH', status: 'PENDING' },
      },
    },
  });

  // Print summary
  const counts = {
    users: await prisma.user.count(),
    restaurants: await prisma.restaurant.count(),
    foodItems: await prisma.foodItem.count(),
    orders: await prisma.order.count(),
    coupons: await prisma.coupon.count(),
  };
  console.log('✅ Seed complete:', counts);
  console.log('\n📋 Demo credentials:');
  console.log('  Super Admin:      admin@foodapp.com     / Admin@123');
  console.log('  Restaurant Admin: owner@burgerpalace.com / Restaurant@123');
  console.log('  Restaurant Admin: owner@sushigarden.com  / Restaurant@123');
  console.log('  Customer 1:       customer1@test.com     / Customer@123');
  console.log('  Customer 2:       customer2@test.com     / Customer@123');
  console.log('  Rider 1:          rider1@test.com        / Rider@123');
  console.log('  Rider 2:          rider2@test.com        / Rider@123');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
