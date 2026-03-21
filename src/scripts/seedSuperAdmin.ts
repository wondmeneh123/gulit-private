import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { admins } from '../db/schema';

const run = async () => {
  const username = process.env.SUPER_ADMIN_USERNAME || 'superadmin';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'ChangeMe123!';
  const fullName = process.env.SUPER_ADMIN_FULL_NAME || 'System Super Admin';

  const existing = await db.query.admins.findFirst({ where: eq(admins.username, username) });
  if (existing) {
    console.log('Super admin already exists');
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.insert(admins).values({ username, fullName, passwordHash, role: 'SUPER', isActive: true });
  console.log('Super admin created');
  process.exit(0);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
