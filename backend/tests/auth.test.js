const authService = require('../src/services/authService');
const prisma = require('../src/config/database');

beforeAll(async () => {
  await prisma.couponUsage.deleteMany();
  await prisma.review.deleteMany();
  await prisma.deliveryAssignment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.deliveryAddress.deleteMany();
  await prisma.restaurantAdminProfile.deleteMany();
  await prisma.riderProfile.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.foodItem.deleteMany();
  await prisma.foodCategory.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany({ where: { email: { contains: 'test-auth' } } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('authService.register', () => {
  it('creates a user and returns tokens', async () => {
    const result = await authService.register({
      firstName: 'Test', lastName: 'User', email: 'test-auth-reg@example.com',
      password: 'Password1!', phone: '5550000001',
    });
    expect(result.user.email).toBe('test-auth-reg@example.com');
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(result.user.passwordHash).toBeUndefined();
  });

  it('throws 409 for duplicate email', async () => {
    await expect(authService.register({
      firstName: 'T', lastName: 'U', email: 'test-auth-reg@example.com',
      password: 'Password1!', phone: '5550000002',
    })).rejects.toMatchObject({ statusCode: 409, code: 'EMAIL_EXISTS' });
  });
});

describe('authService.login', () => {
  it('returns tokens for valid credentials', async () => {
    const result = await authService.login({ email: 'test-auth-reg@example.com', password: 'Password1!' });
    expect(result.accessToken).toBeDefined();
  });

  it('throws 401 for wrong password', async () => {
    await expect(authService.login({ email: 'test-auth-reg@example.com', password: 'wrongpass' }))
      .rejects.toMatchObject({ statusCode: 401, code: 'INVALID_CREDENTIALS' });
  });
});
