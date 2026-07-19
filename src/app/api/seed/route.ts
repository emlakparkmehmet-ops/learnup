import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import * as bcrypt from "bcryptjs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reset = searchParams.get("reset") === "true";

    if (reset) {
      // Clear data in order of dependency
      await prisma.lead.deleteMany();
      await prisma.speakingClubSession.deleteMany();
      await prisma.coachingReports.deleteMany();
      await prisma.examResult.deleteMany();
      await prisma.mockExam.deleteMany();
      await prisma.vocabularyBank.deleteMany();
      await prisma.courseWeek.deleteMany();
      await prisma.studentProfile.deleteMany();
      await prisma.user.deleteMany();
    }

    // Check if seeded
    const userCount = await prisma.user.count();
    if (userCount > 0 && !reset) {
      return NextResponse.json({ message: "Database already seeded. Use ?reset=true to re-seed." });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync("password123", salt);

    // 1. Create Users
    const admin = await prisma.user.create({
      data: {
        name: "Admin LearnUp",
        email: "admin@learnup.com",
        passwordHash: hashedPassword,
        role: "ADMIN",
        phone: "0531 977 31 13",
      },
    });

    const teacher = await prisma.user.create({
      data: {
        name: "Coach Melissa Miller",
        email: "teacher@learnup.com",
        passwordHash: hashedPassword,
        role: "TEACHER",
        phone: "0531 977 11 22",
      },
    });

    const student = await prisma.user.create({
      data: {
        name: "Emre Yilmaz",
        email: "student@learnup.com",
        passwordHash: hashedPassword,
        role: "STUDENT",
        phone: "0532 999 88 77",
      },
    });

    // 2. Create Student Profile
    const studentProfile = await prisma.studentProfile.create({
      data: {
        userId: student.id,
        currentLevel: "B1",
        enrollmentTier: "Private-24",
        coachId: teacher.id,
        streakCount: 5,
        targetExam: "IELTS",
      },
    });

    // 3. Create Course Weeks (18 weeks for A1-A2 and B1-B2)
    const weeksDataA1A2 = [
      { week: 1, topics: "Present Simple 'to be', basic greetings, numbers, countries, and nationalities.", assets: ["Syllabus_A1_W1.pdf", "Vocabulary_List_W1.pdf"] },
      { week: 2, topics: "Possessive adjectives, everyday classroom objects, family members, and singular/plural nouns.", assets: ["Grammar_Guide_W2.pdf"] },
      { week: 3, topics: "Present Simple verbs, daily routines, times, days of the week, and adverbs of frequency.", assets: ["Daily_Routines_Audio.mp3"] },
      { week: 4, topics: "Hobbies, interests, free time activities, collocations, and expressing likes/dislikes.", assets: ["Hobbies_Reading_Passage.pdf"] },
      { week: 5, topics: "There is / There are, prepositions of place, furniture, parts of a house, and home description.", assets: ["House_Vocabulary.pdf"] },
      { week: 6, topics: "Food and drink, countable and uncountable nouns, quantifiers (some, any, much, many, a lot of).", assets: ["Food_And_Drink_W6.pdf"] },
      { week: 7, topics: "Places in town, asking for and giving directions, imperatives, and local landmarks.", assets: ["Town_Directions_Map.png"] },
      { week: 8, topics: "Past Simple regular verbs, past time expressions, pronunciation of '-ed' endings, and historical events.", assets: ["Past_Simple_W8.pdf"] },
      { week: 9, topics: "Past Simple irregular verbs, sharing childhood anecdotes, and summarizing past narratives.", assets: ["Irregular_Verbs_Practice.pdf"] },
      { week: 10, topics: "Shopping vocabulary, clothes, sizes, comparative adjectives, and expressing preferences.", assets: ["Shopping_Dialogue_W10.pdf"] },
      { week: 11, topics: "Weather and climate, seasons, superlative adjectives, and planning outdoor activities.", assets: ["Weather_Syllabus.pdf"] },
      { week: 12, topics: "Health and body parts, common illnesses, modal verbs (should, must, can) for giving advice.", assets: ["Health_Advice_W12.pdf"] },
      { week: 13, topics: "Travel and transport methods, future arrangements using Present Continuous, and booking tickets.", assets: ["Travel_Expressions.pdf"] },
      { week: 14, topics: "Technology and modern media, future predictions using 'will' versus plans using 'going to'.", assets: ["Tech_Future_W14.pdf"] },
      { week: 15, topics: "Work, job professions, work environments, and introduction to Present Perfect Simple.", assets: ["Work_Life_W15.pdf"] },
      { week: 16, topics: "Present Perfect vs Past Simple, experiences, and talking about life milestones.", assets: ["Present_Perfect_W16.pdf"] },
      { week: 17, topics: "General review of levels A1-A2, speaking practice simulations, and basic idiomatic expressions.", assets: ["Final_Speaking_Review.pdf"] },
      { week: 18, topics: "A1-A2 Final Assessment mock test, performance presentation, and next level action plans.", assets: ["Final_Mock_Exam_Paper.pdf"] },
    ];

    const weeksDataB1B2 = [
      { week: 1, topics: "Academic orientation, diagnostic evaluations, dynamic versus stative verbs, and present/past tense review.", assets: ["Syllabus_B1_B2_W1.pdf"] },
      { week: 2, topics: "Education systems, lifelong learning vocabulary, and auxiliary verbs in questions.", assets: ["Education_Vocabulary.pdf"] },
      { week: 3, topics: "Interpersonal relationships, Present Perfect Continuous, state verbs, and descriptive collocations.", assets: ["Relationships_W3.pdf"] },
      { week: 4, topics: "Career paths, job requirements, Past Perfect Simple and Past Perfect Continuous.", assets: ["Career_Paths_W4.pdf"] },
      { week: 5, topics: "Science and technology innovations, future probability, and advanced future continuous forms.", assets: ["Tech_Innovations.pdf"] },
      { week: 6, topics: "Media bias, news reporting vocabulary, and Passive Voice structures across all major tenses.", assets: ["Passive_Voice_W6.pdf"] },
      { week: 7, topics: "Environmental awareness, modal verbs for deduction, speculation, and logical reasoning.", assets: ["Environment_Deductions.pdf"] },
      { week: 8, topics: "Travel, global tourism, Zero, First, and Second Conditional structures.", assets: ["Travel_Conditionals.pdf"] },
      { week: 9, topics: "Money management, investment terminology, Third and Mixed Conditional clauses.", assets: ["Money_Management.pdf"] },
      { week: 10, topics: "Art, architecture, defining vs non-defining relative clauses, and descriptive idioms.", assets: ["Art_Relative_Clauses.pdf"] },
      { week: 11, topics: "Mental health, nutrition, verb patterns (gerunds versus infinitives), and stress management.", assets: ["Health_Gerunds.pdf"] },
      { week: 12, topics: "Crime and local justice systems, reported speech structures, and sophisticated reporting verbs.", assets: ["Crime_Reported_Speech.pdf"] },
      { week: 13, topics: "Social structures, political issues, subjunctive mood, and expressing wishes or regrets.", assets: ["Society_Wishes.pdf"] },
      { week: 14, topics: "Global challenges, immigration, participle clauses, and advanced transition connectors.", assets: ["Global_Connectors.pdf"] },
      { week: 15, topics: "Cognitive psychology, behavior patterns, grammatical inversions, and emphasis structures.", assets: ["Psychology_Inversions.pdf"] },
      { week: 16, topics: "Business growth, marketing strategies, noun clauses, and cleft sentences for emphasis.", assets: ["Business_Clefts.pdf"] },
      { week: 17, topics: "Comprehensive exam strategy coaching (IELTS/TOEFL formats), and speaking club practice.", assets: ["Exam_Strategies_W17.pdf"] },
      { week: 18, topics: "B1-B2 Graduation Project presentation, individual student reports, and milestone coaching evaluations.", assets: ["Graduation_Evaluation_W18.pdf"] },
    ];

    for (const w of weeksDataA1A2) {
      await prisma.courseWeek.create({
        data: {
          courseName: "General English",
          level: "A1-A2",
          weekNumber: w.week,
          topicsCovered: w.topics,
          digitalAssetsUrls: JSON.stringify(w.assets),
        },
      });
    }

    for (const w of weeksDataB1B2) {
      await prisma.courseWeek.create({
        data: {
          courseName: "Academic prep",
          level: "B1-B2",
          weekNumber: w.week,
          topicsCovered: w.topics,
          digitalAssetsUrls: JSON.stringify(w.assets),
        },
      });
    }

    // 4. Create Vocabulary Words (Seeding 5 key words per week for level B1-B2 and A1-A2)
    const vocabData = [
      // A1-A2 Vocabulary Samples
      { level: "A1-A2", week: 1, word: "Greet", definition: "To welcome someone with polite words or actions.", sample: "She greeted the teacher with a smile." },
      { level: "A1-A2", week: 1, word: "Hometown", definition: "The town or city where a person was born or grew up.", sample: "My hometown is Izmir, a beautiful city on the coast." },
      { level: "A1-A2", week: 2, word: "Possess", definition: "To have or own something.", sample: "Different countries possess different cultural traditions." },
      { level: "A1-A2", week: 3, word: "Routine", definition: "A sequence of actions regularly followed.", sample: "Drinking coffee in the morning is part of my daily routine." },
      { level: "A1-A2", week: 4, word: "Leisure", definition: "Time when one is not working or avoiding other duties.", sample: "I enjoy reading novels in my leisure time." },
      
      // B1-B2 Vocabulary Samples
      { level: "B1-B2", week: 1, word: "Acquire", definition: "To gain ownership or control of something; learn or develop.", sample: "Students acquire language skills through continuous practice." },
      { level: "B1-B2", week: 1, word: "Collaborate", definition: "To work jointly on an activity or project.", sample: "We will collaborate on the class presentation." },
      { level: "B1-B2", week: 2, word: "Curriculum", definition: "The subjects comprising a course of study in a school.", sample: "Our B1-B2 curriculum includes both grammar and academic IELTS prep." },
      { level: "B1-B2", week: 2, word: "Fluency", definition: "The quality of being able to speak or write a language easily and correctly.", sample: "Daily speaking practice is essential to reach fluency." },
      { level: "B1-B2", week: 3, word: "Cognitive", definition: "Relating to the mental processes of perception, memory, and judgment.", sample: "Learning a second language improves overall cognitive abilities." },
      { level: "B1-B2", week: 4, word: "Milestone", definition: "An action or event marking a significant stage in development.", sample: "Passing the TOEFL exam was a major milestone in his academic career." },
      { level: "B1-B2", week: 5, word: "Innovation", definition: "The introduction of something new, such as a method, custom, or device.", sample: "Technological innovation has transformed online learning platforms." },
    ];

    for (const v of vocabData) {
      await prisma.vocabularyBank.create({
        data: {
          level: v.level,
          weekNumber: v.week,
          word: v.word,
          definition: v.definition,
          sampleSentence: v.sample,
        },
      });
    }

    // 5. Create Mock Exams
    const exam1Questions = [
      {
        id: "q1",
        type: "grammar",
        question: "By the time we got to the station, the train ___ already left.",
        options: ["has", "have", "had", "was"],
        answer: "had",
      },
      {
        id: "q2",
        type: "vocabulary",
        question: "Which word is a synonym for 'essential'?",
        options: ["unimportant", "crucial", "optional", "minor"],
        answer: "crucial",
      },
      {
        id: "q3",
        type: "reading",
        passage: "Online learning has expanded accessibility for students worldwide. Working professionals can study at their own pace, leading to higher levels of career satisfaction. However, self-discipline remains the single most critical factor for success in remote environments.",
        question: "According to the passage, what is the most critical factor for success in online learning?",
        options: ["Fast internet", "Self-discipline", "Expensive textbooks", "Interactive software"],
        answer: "Self-discipline",
      },
    ];

    const exam1 = await prisma.mockExam.create({
      data: {
        title: "B1 Weekly Mock Exam - Week 1",
        targetLevel: "B1",
        totalQuestions: 3,
        durationMinutes: 15,
        jsonStructure: JSON.stringify(exam1Questions),
      },
    });

    const exam2Questions = [
      {
        id: "q1",
        type: "grammar",
        question: "If I ___ more time, I would travel around the world.",
        options: ["have", "had", "will have", "am having"],
        answer: "had",
      },
      {
        id: "q2",
        type: "vocabulary",
        question: "Select the word that represents 'a significant developmental stage'.",
        options: ["Limitation", "Obstacle", "Milestone", "Requirement"],
        answer: "Milestone",
      },
      {
        id: "q3",
        type: "reading",
        passage: "Speaking clubs are structured social sessions designed to foster natural conversation skills in non-native speakers. Rather than focusing heavily on vocabulary grammar charts, coaches lead debates on current topics to improve rapid speech processing and building student confidence.",
        question: "What is the primary focus of speaking clubs according to the passage?",
        options: ["Learning grammar lists", "Debating current topics to foster natural conversation", "Writing short essays", "Memorizing dialogue sheets"],
        answer: "Debating current topics to foster natural conversation",
      },
    ];

    const exam2 = await prisma.mockExam.create({
      data: {
        title: "B2 Monthly Comprehensive Mock",
        targetLevel: "B2",
        totalQuestions: 3,
        durationMinutes: 20,
        jsonStructure: JSON.stringify(exam2Questions),
      },
    });

    // 6. Create Exam Results (for statistics mapping)
    await prisma.examResult.createMany({
      data: [
        {
          studentId: student.id,
          examId: exam1.id,
          grammarScore: 80,
          readingScore: 90,
          vocabularyScore: 70,
          overallScore: 80,
          evaluatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10), // 10 days ago
        },
        {
          studentId: student.id,
          examId: exam2.id,
          grammarScore: 85,
          readingScore: 95,
          vocabularyScore: 90,
          overallScore: 90,
          evaluatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
        },
      ],
    });

    // 7. Create Speaking Club Sessions
    const now = new Date();
    await prisma.speakingClubSession.createMany({
      data: [
        {
          scheduleTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 19, 0), // Tomorrow at 19:00
          topicTitle: "Career English & Job Interviews Prep",
          zoomLink: "https://zoom.us/j/98765432101",
          maxCapacity: 12,
          bookedStudentIds: JSON.stringify([student.id]),
        },
        {
          scheduleTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 20, 0), // 3 days later at 20:00
          topicTitle: "Global Warming & International Policies Debate",
          zoomLink: "https://zoom.us/j/98765432102",
          maxCapacity: 15,
          bookedStudentIds: JSON.stringify([]),
        },
      ],
    });

    // 8. Create Coaching Reports
    await prisma.coachingReports.create({
      data: {
        studentId: student.id,
        coachId: teacher.id,
        monthIndex: 1,
        behavioralFeedback: "Emre is demonstrating excellent participation in speaking club sessions. His fluency is improving, though he should keep reviewing past perfect constructions to strengthen writing cohesion. Daily WhatsApp tasks are submitted consistently.",
        targetMilestones: JSON.stringify([
          "Achieve >85% in reading comprehension checks",
          "Incorporate 5 new advanced connectors in speaking slots",
          "Perfect past continuous vs past perfect verb pairs",
        ]),
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
      },
    });

    // 9. Pre-seed a few leads to show in Admin Control Tower
    await prisma.lead.createMany({
      data: [
        {
          name: "Selin Demir",
          email: "selin@gmail.com",
          phone: "0533 111 22 33",
          message: "Interested in the A1-A2 Beginner group program starting next month.",
          claimedPromo: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
        },
        {
          name: "Can Kaya",
          email: "can.kaya@outlook.com",
          phone: "0542 333 44 55",
          message: "I need TOEFL prep for university application. Interested in 1-on-1 private lesson tiers.",
          claimedPromo: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 1), // 1 hour ago
        },
      ],
    });

    return NextResponse.json({
      message: "Database seeded successfully!",
      accounts: {
        admin: "admin@learnup.com",
        teacher: "teacher@learnup.com",
        student: "student@learnup.com",
        password: "password123",
      },
    });
  } catch (error: any) {
    console.error("Seeding error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
