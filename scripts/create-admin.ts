import mongoose from 'mongoose';
import { hashPassword } from '../src/lib/auth/password';
import { connectDB } from '../src/lib/db';
import { User } from '../src/models/User';

async function main() {
  const adminName = process.env.ADMIN_NAME?.trim() || 'Zenvisoft Admin';
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error(
      '[create-admin] Missing ADMIN_EMAIL or ADMIN_PASSWORD in environment.'
    );
    process.exit(1);
  }

  if (adminPassword.length < 8) {
    console.error(
      '[create-admin] ADMIN_PASSWORD must be at least 8 characters long.'
    );
    process.exit(1);
  }

  await connectDB();

  const passwordHash = await hashPassword(adminPassword);
  const existingUser = await User.findOne({ email: adminEmail });

  if (existingUser) {
    existingUser.name = adminName;
    existingUser.passwordHash = passwordHash;
    existingUser.role = 'admin';
    existingUser.isActive = true;
    await existingUser.save();
    console.log(
      `[create-admin] Success: Updated existing admin account (${adminEmail}).`
    );
  } else {
    await User.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'admin',
      isActive: true,
    });
    console.log(
      `[create-admin] Success: Created initial admin account (${adminEmail}).`
    );
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(
    '[create-admin] Failed:',
    err instanceof Error ? err.message : 'Unknown error'
  );
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});

