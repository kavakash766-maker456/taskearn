// prisma/seed.ts - Database seeding script for initial data
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Create Super Admin
  const superAdminPassword = await bcrypt.hash("admin123456", 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@taskearn.pro" },
    update: {},
    create: {
      email: "admin@taskearn.pro",
      username: "superadmin",
      password: superAdminPassword,
      firstName: "Super",
      lastName: "Admin",
      role: "SUPER_ADMIN",
      emailVerified: true,
      referralCode: "SUPERADMIN",
    },
  });

  console.log("✅ Created super admin:", superAdmin);

  // Create Platform Settings
  const settings = await prisma.platformSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      commissionPercentage: 10,
      withdrawalFee: 2.5,
      minWithdrawal: 10,
      maxWithdrawal: 10000,
      maintenanceMode: false,
    },
  });

  console.log("✅ Created platform settings:", settings);

  // Create sample email templates
  const templates = [
    {
      name: "email_verification",
      subject: "Verify Your Email - TaskEarn Pro",
      htmlContent: `<h1>Email Verification</h1><p>Click the link to verify your email: {{verificationLink}}</p>`,
      textContent: "Click the link to verify your email: {{verificationLink}}",
      variables: ["verificationLink", "userName"],
    },
    {
      name: "password_reset",
      subject: "Reset Your Password - TaskEarn Pro",
      htmlContent: `<h1>Password Reset</h1><p>Click to reset: {{resetLink}}</p>`,
      textContent: "Click to reset: {{resetLink}}",
      variables: ["resetLink", "userName"],
    },
    {
      name: "job_approved",
      subject: "Your Job Submission Was Approved",
      htmlContent: `<h1>Approved!</h1><p>Your submission for {{jobTitle}} has been approved. Check your wallet for {{amount}}.</p>`,
      textContent: "Your submission has been approved.",
      variables: ["jobTitle", "amount", "userName"],
    },
  ];

  for (const template of templates) {
    await prisma.emailTemplate.upsert({
      where: { name: template.name },
      update: {},
      create: template,
    });
  }

  console.log("✅ Created email templates");
}

main()
  .then(async () => {
    console.log("✅ Seeding completed successfully");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seeding failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
