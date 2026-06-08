import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { seedColleges } from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  await prisma.savedCollege.deleteMany();
  await prisma.savedComparison.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cutoff.deleteMany();
  await prisma.course.deleteMany();
  await prisma.college.deleteMany();

  for (const college of seedColleges) {
    await prisma.college.create({
      data: {
        id: college.id,
        slug: college.slug,
        name: college.name,
        city: college.city,
        state: college.state,
        type: college.type,
        overview: college.overview,
        established: college.established,
        accreditation: college.accreditation,
        annualFees: college.annualFees,
        rating: college.rating,
        medianPackage: college.medianPackage,
        highestPackage: college.highestPackage,
        placementRate: college.placementRate,
        campusSize: college.campusSize,
        nirfRank: college.nirfRank,
        dataVerifiedAt: new Date(college.dataVerifiedAt),
        dataSourceUrls: college.dataSourceUrls,
        dataNotes: college.dataNotes,
        exams: college.exams,
        programs: college.programs,
        facilities: college.facilities,
        topRecruiters: college.topRecruiters,
        courses: {
          create: college.courses.map((course) => ({
            name: course.name,
            duration: course.duration,
            annualFees: course.annualFees,
            seats: course.seats
          }))
        },
        cutoffs: {
          create: college.cutoffs.map((cutoff) => ({
            exam: cutoff.exam,
            program: cutoff.program,
            category: cutoff.category,
            closingRank: cutoff.closingRank
          }))
        },
        reviews: {
          create: college.reviews.map((review) => ({
            author: review.author,
            rating: review.rating,
            graduationYear: review.graduationYear,
            text: review.text
          }))
        }
      }
    });
  }

  console.log(`Seeded ${seedColleges.length} colleges`);

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const admin = await prisma.user.create({
      data: {
        name: process.env.ADMIN_NAME || "CampusCompass Admin",
        email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
        passwordHash: await hash(process.env.ADMIN_PASSWORD, 12),
        role: "admin"
      },
      select: { email: true }
    });
    console.log(`Seeded admin user ${admin.email}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
