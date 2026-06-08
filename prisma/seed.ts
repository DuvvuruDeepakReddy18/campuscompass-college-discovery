import { PrismaClient } from "@prisma/client";
import { seedColleges } from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  await prisma.savedCollege.deleteMany();
  await prisma.savedComparison.deleteMany();
  await prisma.session.deleteMany();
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
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
