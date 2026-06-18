const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Load models
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizResult = require('../models/QuizResult');
const Attendance = require('../models/Attendance');
const Resource = require('../models/Resource');
const Notice = require('../models/Notice');

// Connect to DB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/selms');

const seedData = async () => {
  try {
    // Clear existing data
    console.log('Clearing database...');
    await User.deleteMany();
    await Course.deleteMany();
    await Enrollment.deleteMany();
    await Assignment.deleteMany();
    await Submission.deleteMany();
    await Quiz.deleteMany();
    await Question.deleteMany();
    await QuizResult.deleteMany();
    await Attendance.deleteMany();
    await Resource.deleteMany();
    await Notice.deleteMany();

    console.log('Database cleared. Seeding records...');

    // 1. Create Users
    const HOD = await User.create({
      name: 'Dr. Sarah Connor',
      email: 'hod@selms.edu',
      password: 'Admin@123',
      role: 'hod',
      designation: 'Professor & HOD',
    });

    const Admin = await User.create({
      name: 'Admin Desk',
      email: 'admin@selms.edu',
      password: 'Admin@123',
      role: 'admin',
    });

    const Teacher1 = await User.create({
      name: 'Dr. Alice Smith',
      email: 'teacher@selms.edu',
      password: 'Teacher@123',
      role: 'teacher',
      designation: 'Associate Professor (AI)',
    });

    const Teacher2 = await User.create({
      name: 'Prof. Bob Johnson',
      email: 'bob.johnson@selms.edu',
      password: 'Teacher@123',
      role: 'teacher',
      designation: 'Assistant Professor (SE)',
    });

    const Student1 = await User.create({
      name: 'John Doe',
      email: 'student@selms.edu',
      password: 'Student@123',
      role: 'student',
      studentId: 'SE-2023-089',
      semester: '6',
    });

    const Student2 = await User.create({
      name: 'Jane Watson',
      email: 'jane.watson@selms.edu',
      password: 'Student@123',
      role: 'student',
      studentId: 'SE-2023-112',
      semester: '6',
    });

    const Student3 = await User.create({
      name: 'Michael Scott',
      email: 'michael.scott@selms.edu',
      password: 'Student@123',
      role: 'student',
      studentId: 'SE-2023-044',
      semester: '6',
    });

    console.log('Users seeded.');

    // 2. Create Courses
    const Course1 = await Course.create({
      name: 'Machine Learning',
      code: 'CS-401',
      description: 'Foundations of supervised and unsupervised learning algorithms.',
      creditHours: 3,
      semester: '6',
      teacher: Teacher1._id,
      category: 'Artificial Intelligence',
    });

    const Course2 = await Course.create({
      name: 'Deep Learning',
      code: 'CS-402',
      description: 'neural networks, CNNs, RNNs, transformers, and deep generative models.',
      creditHours: 4,
      semester: '6',
      teacher: Teacher2._id,
      category: 'Artificial Intelligence',
    });

    const Course3 = await Course.create({
      name: 'Natural Language Processing',
      code: 'CS-403',
      description: 'Computational techniques for analyzing, parsing, and understanding human language.',
      creditHours: 3,
      semester: '6',
      teacher: Teacher1._id,
      category: 'Artificial Intelligence',
    });

    const Course4 = await Course.create({
      name: 'Software Requirements Engineering',
      code: 'SE-302',
      description: 'Elicitation, specification, validation, and management of software requirements.',
      creditHours: 3,
      semester: '6',
      teacher: Teacher2._id,
      category: 'Software Engineering',
    });

    console.log('Courses seeded.');

    // 3. Create Enrollments
    const students = [Student1, Student2, Student3];
    const courses = [Course1, Course2, Course3, Course4];

    for (const student of students) {
      for (const course of courses) {
        await Enrollment.create({
          student: student._id,
          course: course._id,
          status: 'active',
        });
      }
    }
    console.log('Enrollments seeded.');

    // 4. Create Notices
    await Notice.create({
      title: 'SE-LMS Portal Launch',
      content: 'Welcome to the newly launched Software Engineering Department LMS. Use this portal to track classes, submit assignments, attempt quizzes, and download materials.',
      targetRole: 'all',
      author: HOD._id,
    });

    await Notice.create({
      title: 'HOD Audit & Faculty Meeting',
      content: 'There will be an academic audit of all AI and SE courses this Friday. Teachers are requested to complete grading portfolios.',
      targetRole: 'teacher',
      author: HOD._id,
    });

    await Notice.create({
      title: 'Midterm Submission Guidelines',
      content: 'Ensure all assignment PDF uploads are properly formatted with cover pages including student IDs.',
      targetRole: 'student',
      author: Admin._id,
    });
    console.log('Notices seeded.');

    // 5. Create Resource Library
    await Resource.create({
      title: 'Stanford CS229 Machine Learning Lecture Notes',
      description: 'Core reading syllabus notes for regression and validation.',
      type: 'notes',
      externalLink: 'https://cs229.stanford.edu/syllabus.html',
      course: Course1._id,
      uploadedBy: Teacher1._id,
    });

    await Resource.create({
      title: 'ImageNet CNN Model weights dataset',
      description: 'Pre-trained weights and scripts for ImageNet transfer learning.',
      type: 'dataset',
      externalLink: 'https://github.com/keras-team/keras-applications',
      course: Course2._id,
      uploadedBy: Teacher2._id,
    });

    await Resource.create({
      title: 'Attention Is All You Need Research Paper',
      description: 'Original transformer architecture paper.',
      type: 'research_paper',
      externalLink: 'https://arxiv.org/abs/1706.03762',
      course: Course2._id,
      uploadedBy: Teacher2._id,
    });
    console.log('Resources seeded.');

    // 6. Create Assignments
    const Assignment1 = await Assignment.create({
      course: Course1._id,
      title: 'Linear & Logistic Regression from scratch',
      description: 'Implement Gradient Descent for Linear and Logistic Regression in NumPy. Do not use scikit-learn. Submit Jupyter Notebook.',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    });

    const Assignment2 = await Assignment.create({
      course: Course2._id,
      title: 'CNN MNIST Classification',
      description: 'Implement a CNN model to classify MNIST digits with >99% accuracy. Write feedback analysis on pooling layer options.',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    });
    console.log('Assignments seeded.');

    // 7. Create Submissions
    // Student 1 (John) submitted ML assignment (Un-graded)
    await Submission.create({
      assignment: Assignment1._id,
      student: Student1._id,
      fileUrl: '/uploads/submission-john-ml.ipynb',
      submittedAt: Date.now(),
    });

    // Student 2 (Jane) submitted ML assignment (Graded)
    await Submission.create({
      assignment: Assignment1._id,
      student: Student2._id,
      fileUrl: '/uploads/submission-jane-ml.ipynb',
      submittedAt: Date.now() - 24 * 60 * 60 * 1000,
      grade: 95,
      feedback: 'Excellent work. Gradient descent curves are nicely plotted and code is clean.',
      status: 'graded',
    });

    // Student 3 (Michael) submitted ML assignment (Graded)
    await Submission.create({
      assignment: Assignment1._id,
      student: Student3._id,
      fileUrl: '/uploads/submission-michael-ml.ipynb',
      submittedAt: Date.now() - 24 * 60 * 60 * 1000,
      grade: 75,
      feedback: 'Good work, but you forgot to normalize inputs. Convergence is slow.',
      status: 'graded',
    });
    console.log('Submissions seeded.');

    // 8. Create Quizzes
    const Quiz1 = await Quiz.create({
      course: Course1._id,
      title: 'Machine Learning Basics MCQ',
      durationMinutes: 10,
      passingMarks: 2,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    });

    // 9. Create Questions
    const Q1 = await Question.create({
      quiz: Quiz1._id,
      text: 'Which of the following is an example of unsupervised learning?',
      options: ['Linear Regression', 'Logistic Regression', 'K-Means Clustering', 'Support Vector Machines'],
      correctAnswerIndex: 2,
    });

    const Q2 = await Question.create({
      quiz: Quiz1._id,
      text: 'What is the primary function of a validation dataset?',
      options: ['Train model parameters', 'Tune hyperparameters and prevent overfitting', 'Provide final test accuracy', 'Pre-process input images'],
      correctAnswerIndex: 1,
    });

    const Q3 = await Question.create({
      quiz: Quiz1._id,
      text: 'Which activation function outputs values in the range [0, 1]?',
      options: ['ReLU', 'Sigmoid', 'Tanh', 'Softmax'],
      correctAnswerIndex: 1,
    });
    console.log('Quiz questions seeded.');

    // 10. Create Quiz Results
    // Jane took it and passed
    await QuizResult.create({
      quiz: Quiz1._id,
      student: Student2._id,
      score: 3,
      passed: true,
    });

    // John took it and failed
    await QuizResult.create({
      quiz: Quiz1._id,
      student: Student1._id,
      score: 1,
      passed: false,
    });
    console.log('Quiz results seeded.');

    // 11. Create Attendance logs
    const statusOpts = ['present', 'present', 'present', 'late', 'absent']; // biases towards present
    
    // Create attendance logs for the last 10 days
    for (let i = 0; i < 10; i++) {
      const logDate = new Date();
      logDate.setDate(logDate.getDate() - i);
      logDate.setUTCHours(0, 0, 0, 0);

      for (const student of students) {
        for (const course of courses) {
          // Randomized status
          const randIdx = Math.floor(Math.random() * statusOpts.length);
          const stat = statusOpts[randIdx];

          await Attendance.create({
            course: course._id,
            student: student._id,
            date: logDate,
            status: stat,
          });
        }
      }
    }
    console.log('Attendance logs seeded.');

    console.log('Database Seeding Successful! Shutting down process...');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error: ', err.message);
    process.exit(1);
  }
};

seedData();
