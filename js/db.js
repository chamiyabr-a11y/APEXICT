class MockDB {
    constructor() {
        this.DEFAULT_COURSES = [
            { 
                id: 'c1', 
                title: 'G.C.E. A/L 2026 — Theory & Python Coding', 
                description: 'Complete syllabus covering Python programming, SQL databases, logic gates, networking, and system architecture.', 
                category: 'Python',
                schedule: 'Sundays: 8:00 AM – 12:30 PM', 
                link: 'https://zoom.us/j/9876543210',
                zoomLink: 'https://zoom.us/j/9876543210',
                active: true,
                status: 'live',
                price: 3000,
                duration: 12,
                enrolledCount: 24,
                image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80',
                tags: ['A/L 2026', 'Python', 'SQL']
            },
            { 
                id: 'c2', 
                title: 'G.C.E. A/L 2027 — Theory Foundations', 
                description: 'Number systems, logic gate circuits, computer hardware, operating systems & fundamental algorithms.', 
                category: 'ICT Theory',
                schedule: 'Saturdays: 2:00 PM – 6:00 PM', 
                link: 'https://zoom.us/j/8765432109',
                zoomLink: 'https://zoom.us/j/8765432109',
                active: false,
                status: 'published',
                price: 3000,
                duration: 12,
                enrolledCount: 18,
                image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
                tags: ['A/L 2027', 'Theory', 'Hardware']
            },
            { 
                id: 'c3', 
                title: 'O/L Grade 11 — Revision & Model Papers', 
                description: 'Complete Grade 11 ICT syllabus, unit revision, model paper discussions and past paper practice.', 
                category: 'ICT Theory',
                schedule: 'Tuesdays: 4:30 PM – 7:00 PM', 
                link: 'https://zoom.us/j/7654321098',
                zoomLink: 'https://zoom.us/j/7654321098',
                active: false,
                status: 'published',
                price: 2000,
                duration: 8,
                enrolledCount: 31,
                image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80',
                tags: ['O/L Grade 11', 'Exams', 'Papers']
            },
            { 
                id: 'c4', 
                title: 'O/L Grade 10 — ICT Foundations & HTML', 
                description: 'Operating systems, HTML/CSS web authoring, spreadsheet modeling (Excel) and computer basics.', 
                category: 'Web Dev',
                schedule: 'Thursdays: 4:30 PM – 7:00 PM', 
                link: 'https://zoom.us/j/6543210987',
                zoomLink: 'https://zoom.us/j/6543210987',
                active: false,
                status: 'draft',
                price: 2000,
                duration: 8,
                enrolledCount: 12,
                image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
                tags: ['O/L Grade 10', 'HTML', 'OS']
            }
        ];

        // Monthly module definitions per course
        this.DEFAULT_COURSE_MODULES = [
            {
                id: 'cm1', courseId: 'c1', month: 'July 2026',
                title: 'July 2026 — Python Basics & Variables',
                description: 'සෑම ඉරිදා රාත්‍රී 8 සිට 10 දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. Python variables, data types, screen output and basic control flow.',
                price: 3000,
                order: 1,
                coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80'
            },
            {
                id: 'cm2', courseId: 'c1', month: 'August 2026',
                title: 'August 2026 — Loops, Functions & SQL Intro',
                description: 'සෑම ඉරිදා රාත්‍රී 8 සිට 10 දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. For loops, while loops, functions and SQL SELECT queries.',
                price: 3000,
                order: 2,
                coverImage: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=400&q=80'
            },
            {
                id: 'cm3', courseId: 'c1', month: 'September 2026',
                title: 'September 2026 — Advanced SQL & Logic Gates',
                description: 'සෑම ඉරිදා රාත්‍රී 8 සිට 10 දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. SQL JOIN, WHERE, ORDER BY and Logic Gate circuits.',
                price: 3000,
                order: 3,
                coverImage: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=400&q=80'
            },
            {
                id: 'cm4', courseId: 'c1', month: 'October 2026',
                title: 'October 2026 — Networking & Number Systems',
                description: 'සෑම ඉරිදා රාත්‍රී 8 සිට 10 දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. OSI Model, IP addressing and Number System conversions.',
                price: 3000,
                order: 4,
                coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=400&q=80'
            },
            {
                id: 'cm5', courseId: 'c2', month: 'July 2026',
                title: 'July 2026 — Logic Gates & Boolean Algebra',
                description: 'සෑම සෙනසුරාදා 2 PM සිට 6 PM දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. Truth tables, Boolean laws, and circuit diagrams.',
                price: 3000,
                order: 1,
                coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80'
            },
            {
                id: 'cm6', courseId: 'c2', month: 'August 2026',
                title: 'August 2026 — Computer Hardware & Architecture',
                description: 'සෑම සෙනසුරාදා 2 PM සිට 6 PM දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. CPU, memory, storage and system architecture.',
                price: 3000,
                order: 2,
                coverImage: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=400&q=80'
            },
            {
                id: 'cm7', courseId: 'c3', month: 'July 2026',
                title: 'July 2026 — ICT Revision & Model Papers',
                description: 'සෑම අඟහරුවාදා 4:30 PM සිට 7:00 PM දක්වා Zoom ක්ලාස් සජීවීව පැවැත්වේ. Complete unit revision with past paper discussions.',
                price: 2000,
                order: 1,
                coverImage: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=400&q=80'
            }
        ];

        this.DEFAULT_RECORDINGS = [
            { 
                id: 'r1', courseId: 'c1', month: 'July 2026',
                title: 'Python Lesson 01: Variables, Data Types & Screen Output', 
                duration: '45:20', 
                url: 'https://www.youtube.com/embed/kqtD5dpn9C8', 
                thumb: 'https://img.youtube.com/vi/kqtD5dpn9C8/mqdefault.jpg',
                date: '2026-07-07',
                teacherEmail: 'teacher.perera@apexict.lk',
                teacherName: 'Mr. Kasun Bandara',
                description: 'Introduction to Python compiler, variable syntax, string & integer types.' 
            },
            { 
                id: 'r2', courseId: 'c1', month: 'July 2026',
                title: 'Python Lesson 02: Control Structures, If-Else & Loops', 
                duration: '52:10', 
                url: 'https://www.youtube.com/embed/HXV3zeQKqGY', 
                thumb: 'https://img.youtube.com/vi/HXV3zeQKqGY/mqdefault.jpg',
                date: '2026-07-14',
                teacherEmail: 'teacher.perera@apexict.lk',
                teacherName: 'Mr. Kasun Bandara',
                description: 'For loops, while loops, range function and conditional routing in Python.' 
            },
            { 
                id: 'r3', courseId: 'c1', month: 'July 2026',
                title: 'Python Class Masterclass: OOP & Methods (Nimali Batch)', 
                duration: '50:15', 
                url: 'https://www.youtube.com/embed/kqtD5dpn9C8', 
                thumb: 'https://img.youtube.com/vi/kqtD5dpn9C8/mqdefault.jpg',
                date: '2026-07-09',
                teacherEmail: 'teacher.nimali@apexict.lk',
                teacherName: 'Ms. Nimali Karunaratne',
                description: 'Classes, objects, constructor methods (__init__) and encapsulation.' 
            },
            { 
                id: 'r4', courseId: 'c1', month: 'August 2026',
                title: 'SQL Database 01: Relational Tables & SELECT Queries', 
                duration: '38:45', 
                url: 'https://www.youtube.com/embed/W6NZfCJ1zes', 
                thumb: 'https://img.youtube.com/vi/W6NZfCJ1zes/mqdefault.jpg',
                date: '2026-08-04',
                teacherEmail: 'teacher.perera@apexict.lk',
                teacherName: 'Mr. Kasun Bandara',
                description: 'Creating tables, Primary keys, Foreign keys, and executing basic SELECT queries.' 
            },
            { 
                id: 'r5', courseId: 'c2', month: 'July 2026',
                title: 'Logic Gates 01: Truth Tables for AND, OR, NOT, NAND & NOR', 
                duration: '41:15', 
                url: 'https://www.youtube.com/embed/gI-qXk7XojA', 
                thumb: 'https://img.youtube.com/vi/gI-qXk7XojA/mqdefault.jpg',
                date: '2026-07-05',
                teacherEmail: 'teacher.perera@apexict.lk',
                teacherName: 'Mr. Kasun Bandara',
                description: 'Understanding logic gate symbols, Boolean expression reduction and circuit diagrams.' 
            },
            { 
                id: 'r6', courseId: 'c2', month: 'July 2026',
                title: 'Networking Fundamentals: OSI Model & IP Addressing', 
                duration: '50:30', 
                url: 'https://www.youtube.com/embed/IPvYjXWMtgw', 
                thumb: 'https://img.youtube.com/vi/IPvYjXWMtgw/mqdefault.jpg',
                date: '2026-07-12',
                teacherEmail: 'teacher.nimali@apexict.lk',
                teacherName: 'Ms. Nimali Karunaratne',
                description: 'Detailed analysis of the 7 layers of OSI model, IPv4 vs IPv6, and subnet masks.' 
            }
        ];

        this.DEFAULT_MATERIALS = [
            { id: 'm1', courseId: 'c1', month: 'July 2026', title: 'Python Programming Tute 01 — Syntax & Data Types', category: 'tutes', size: '4.2 MB', course: 'A/L 2026', link: 'https://drive.google.com' },
            { id: 'm2', courseId: 'c1', month: 'July 2026', title: 'Python Loop Exercises & Logic Problems', category: 'tutes', size: '2.8 MB', course: 'A/L 2026', link: 'https://drive.google.com' },
            { id: 'm3', courseId: 'c1', month: 'August 2026', title: 'SQL Queries Handout — SELECT, JOIN, WHERE', category: 'tutes', size: '5.1 MB', course: 'A/L 2026', link: 'https://drive.google.com' },
            { id: 'm4', courseId: 'c2', month: 'July 2026', title: 'Logic Gates & Boolean Algebra Reference Guide', category: 'tutes', size: '3.4 MB', course: 'A/L 2027', link: 'https://drive.google.com' },
            { id: 'm5', courseId: 'c1', month: 'July 2026', title: 'G.C.E. A/L ICT 2024 Past Exam Paper (Full)', category: 'pastpapers', size: '3.5 MB', course: 'Past Papers', link: 'https://drive.google.com' },
            { id: 'm6', courseId: 'c1', month: 'July 2026', title: 'G.C.E. A/L ICT 2023 Past Exam Paper + Marking Scheme', category: 'pastpapers', size: '6.0 MB', course: 'Past Papers', link: 'https://drive.google.com' },
            { id: 'm7', courseId: 'c1', month: 'August 2026', title: 'Apex ICT Model Paper 01 — A/L 2026 Revision', category: 'modelpapers', size: '2.3 MB', course: 'Model Papers', link: 'https://drive.google.com' },
            { id: 'm8', courseId: 'c4', month: 'July 2026', title: 'HTML5 & CSS3 Cheatsheet for Grade 10 & 11', category: 'tutes', size: '1.9 MB', course: 'O/L ICT', link: 'https://drive.google.com' }
        ];

        this.DEFAULT_ANNOUNCEMENTS = [
            { id: 'a1', title: '📢 Python Assignment 02 Released', date: 'July 28, 2026', body: 'Complete the Python loop exercises in Tute 02. Submit your answers before Sunday class.' },
            { id: 'a2', title: '🔴 Zoom Links Updated for August Batch', date: 'July 25, 2026', body: 'August live class Zoom links are active. Access them anytime from your Course tab.' },
            { id: 'a3', title: '📑 Model Paper 02 Available for Download', date: 'July 20, 2026', body: 'Model Paper 02 is uploaded under Assignments & Slips tab.' }
        ];

        this.DEFAULT_QUIZZES = [
            { 
                id: 'q1', 
                title: 'Logic Gates & Boolean Algebra', 
                subject: 'Theory', 
                timeLimit: 1200, 
                questions: [
                    { q: 'Which logic gate outputs 0 ONLY when ALL inputs are 1?', options: ['AND Gate', 'OR Gate', 'NAND Gate', 'NOR Gate'], ans: 2, exp: 'NAND is the inverse of AND. AND outputs 1 when all inputs are 1, so NAND outputs 0.' },
                    { q: 'The Boolean expression A + A\'B simplifies to:', options: ['A + B', 'A', 'B', 'AB'], ans: 0, exp: 'Distributive Law: A + A\'B = (A + A\')(A + B) = 1·(A + B) = A + B.' },
                    { q: 'How many selection lines does an 8-to-1 Multiplexer require?', options: ['2', '3', '4', '8'], ans: 1, exp: '2^S = N inputs: 2^3 = 8, so 3 selection lines are required.' },
                    { q: 'De Morgan\'s Theorem states that (A·B)\' equals:', options: ['A\'·B\'', 'A\' + B\'', 'A·B', 'A + B'], ans: 1, exp: 'The complement of a product equals the sum of individual complements.' },
                    { q: 'Which expression represents an XOR gate?', options: ['A·B + A\'·B\'', 'A·B\' + A\'·B', 'A + B', 'A·B'], ans: 1, exp: 'XOR outputs 1 when inputs differ: A⊕B = AB\' + A\'B.' }
                ]
            },
            { 
                id: 'q2', 
                title: 'Python Programming Fundamentals', 
                subject: 'Python', 
                timeLimit: 1200, 
                questions: [
                    { q: 'What is the type of: type([1, 2, "three"])?', options: ['<class "tuple">', '<class "list">', '<class "dict">', '<class "set">'], ans: 1, exp: 'Square brackets [] declare a list in Python.' },
                    { q: 'Which keyword defines a function in Python?', options: ['func', 'function', 'def', 'declare'], ans: 2, exp: 'The def keyword is used to define functions.' },
                    { q: 'What does print("hi" * 3) output?', options: ['hihihi', 'hi 3', 'hi*3', 'Error'], ans: 0, exp: 'String multiplication repeats the string.' },
                    { q: 'Which structure uses key:value pairs with {}?', options: ['List', 'Tuple', 'Set', 'Dictionary'], ans: 3, exp: 'Dictionaries store key:value pairs inside curly braces.' },
                    { q: 'What is the output of 10 // 3 in Python?', options: ['3.33', '3', '4', '3.0'], ans: 1, exp: '// is integer (floor) division.' }
                ]
            },
            { 
                id: 'q3', 
                title: 'SQL Database Systems', 
                subject: 'SQL', 
                timeLimit: 1200, 
                questions: [
                    { q: 'Which SQL command retrieves data from a database?', options: ['GET', 'FETCH', 'SELECT', 'RETRIEVE'], ans: 2, exp: 'SELECT is the SQL command used to query records.' },
                    { q: 'Which clause filters rows based on a condition?', options: ['GROUP BY', 'ORDER BY', 'WHERE', 'HAVING'], ans: 2, exp: 'WHERE filters rows before grouping.' },
                    { q: 'What is a Primary Key?', options: ['Foreign link', 'Unique record identifier', 'Duplicate key', 'Index key'], ans: 1, exp: 'A Primary Key uniquely identifies each row in a database table.' },
                    { q: 'Which JOIN returns matching rows from both tables?', options: ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN'], ans: 2, exp: 'INNER JOIN returns records with matching keys in both tables.' },
                    { q: 'Which command removes specific rows from a table?', options: ['REMOVE', 'DELETE', 'DROP', 'TRUNCATE'], ans: 1, exp: 'DELETE removes matching rows based on WHERE criteria.' }
                ]
            },
            { 
                id: 'q4', 
                title: 'Number Systems & Data Representation', 
                subject: 'Theory', 
                timeLimit: 900, 
                questions: [
                    { q: 'What is binary 25 in decimal?', options: ['11000', '11001', '10011', '11011'], ans: 1, exp: '25 = 16 + 8 + 1 = 11001 in binary.' },
                    { q: 'Convert Hexadecimal F2 to Decimal:', options: ['225', '242', '252', '232'], ans: 1, exp: 'F2 = (15 × 16) + 2 = 240 + 2 = 242.' },
                    { q: 'How many bits are in one Byte?', options: ['4', '8', '16', '32'], ans: 1, exp: '1 Byte consists of 8 bits.' },
                    { q: 'ASCII stands for:', options: ['American Standard Code for Information Interchange', 'Advanced System Code for Input', 'American Standard Computer Index', 'Automated System Code'], ans: 0, exp: 'ASCII = American Standard Code for Information Interchange.' }
                ]
            }
        ];

        this.DEFAULT_SLIPS = [
            { id: 's1', user: 'sajith@gmail.com', studentName: 'Sajith Fernando', courseId: 'c1', courseTitle: 'G.C.E. A/L 2026 — Theory & Python Coding', month: 'July 2026', amount: 3000, paymentMethod: 'Bank Transfer', notes: 'Bank transfer via Bank of Ceylon (Ref: BOC-88912)', date: '2026-07-25', status: 'approved' },
            { id: 's2', user: 'sajith@gmail.com', studentName: 'Sajith Fernando', courseId: 'c1', courseTitle: 'G.C.E. A/L 2026 — Theory & Python Coding', month: 'August 2026', amount: 3000, paymentMethod: 'Bank Transfer', notes: 'Online slip upload (Deposit Slip #9941)', date: '2026-07-30', status: 'pending' },
            { id: 's3', user: 'kasun@gmail.com', studentName: 'Kasun Perera', courseId: 'c1', courseTitle: 'G.C.E. A/L 2026 — Theory & Python Coding', month: 'August 2026', amount: 3000, paymentMethod: 'Online Gateway', transactionId: 'TXN-98410294', cardLast4: '4242', notes: 'Paid online via Card (Visa ending 4242)', date: '2026-08-01', status: 'approved' }
        ];

        this.DEFAULT_TEACHERS = [
            {
                id: 't-101',
                name: 'Mr. Kasun Bandara',
                email: 'teacher.perera@apexict.lk',
                phone: '0771122334',
                username: 'KB1001',
                status: 'active',
                summary: 'Senior ICT Lecturer specializing in A/L Python programming, SQL databases & logic circuits with 7+ years of experience.',
                hardSkills: 'Python, SQL, Logic Gates, Cisco Networking, Linux',
                softSkills: 'Mentoring, Problem Solving, Interactive Teaching',
                joinedDate: 'Jan 2026',
                photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
            },
            {
                id: 't-102',
                name: 'Ms. Nimali Karunaratne',
                email: 'teacher.nimali@apexict.lk',
                phone: '0759988776',
                username: 'NK2002',
                status: 'active',
                summary: 'B.Sc. Computing (Hons) graduate specializing in O/L & A/L ICT foundations, HTML5/CSS3 web dev and algorithm analysis.',
                hardSkills: 'HTML/CSS, JavaScript, Flowcharts, Number Systems, MS Excel',
                softSkills: 'Student Guidance, Patience, Exam Paper Discussions',
                joinedDate: 'Feb 2026',
                photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
            }
        ];

        this.DEFAULT_USERS = [
            { 
                email: 'sajith@gmail.com', pass: '123', name: 'Sajith Fernando', phone: '0714555513', 
                address: 'No. 45, Kandy Road, Malabe',
                role: 'student', xp: 350, level: 4, streak: 3, joinedDate: 'July 2026',
                selectedTeacherEmail: 'teacher.perera@apexict.lk',
                selectedTeacherName: 'Mr. Kasun Bandara',
                unlockedModules: [{ courseId: 'c1', month: 'July 2026' }]
            },
            { 
                email: 'kasun@gmail.com', pass: '123', name: 'Kasun Perera', phone: '0771234567', 
                address: 'No. 12, Galle Road, Panadura',
                role: 'student', xp: 520, level: 6, streak: 5, joinedDate: 'June 2026',
                selectedTeacherEmail: 'teacher.perera@apexict.lk',
                selectedTeacherName: 'Mr. Kasun Bandara',
                unlockedModules: [{ courseId: 'c1', month: 'July 2026' }, { courseId: 'c1', month: 'August 2026' }]
            },
            { 
                email: 'nimali@gmail.com', pass: '123', name: 'Nimali Karunaratne', phone: '0759876543', 
                address: 'No. 88, Highlevel Road, Nugegoda',
                role: 'student', xp: 280, level: 3, streak: 2, joinedDate: 'July 2026',
                selectedTeacherEmail: 'teacher.nimali@apexict.lk',
                selectedTeacherName: 'Ms. Nimali Karunaratne',
                unlockedModules: []
            },
            {
                email: 'teacher.perera@apexict.lk', pass: '123', name: 'Mr. Kasun Bandara', phone: '0771122334',
                role: 'teacher', username: 'KB1001', joinedDate: 'Jan 2026', status: 'active'
            },
            {
                email: 'teacher.nimali@apexict.lk', pass: '123', name: 'Ms. Nimali Karunaratne', phone: '0759988776',
                role: 'teacher', username: 'NK2002', joinedDate: 'Feb 2026', status: 'active'
            }
        ];

        this.DEFAULT_ACTIVITY_LOGS = [
            { id: 1, user: 'admin@apexict.lk', action: 'Approved Payment Slip #s1', details: 'Slip for Sajith Fernando approved — July 2026 module unlocked', timestamp: new Date().toISOString() },
            { id: 2, user: 'sajith@gmail.com', action: 'Student Login', details: 'Logged into Student Portal', timestamp: new Date().toISOString() },
            { id: 3, user: 'sajith@gmail.com', action: 'Quiz Completed', details: 'Completed Quiz: Logic Gates (Score: 100%)', timestamp: new Date().toISOString() },
            { id: 4, user: 'sajith@gmail.com', action: 'Recording Viewed', details: 'Watched: Python Lesson 01 (July 2026 Module)', timestamp: new Date().toISOString() },
            { id: 5, user: 'sajith@gmail.com', action: 'Module Accessed', details: 'Accessed July 2026 unlocked content', timestamp: new Date().toISOString() }
        ];

        this.DEFAULT_TEACHER_APPLICATIONS = [];

        this.DEFAULT_TEACHERS = [];

        this.DEFAULT_TEACHER_SESSIONS = [];

        this.DEFAULT_TEACHER_CHAT_MESSAGES = [];

        this.DEFAULT_BADGES = [
            { id: 'b1', title: 'First Step', desc: 'Logged in for the first time', icon: '🌟' },
            { id: 'b2', title: 'Quiz Master', desc: 'Scored 100% on a quiz', icon: '🧠' },
            { id: 'b3', title: 'Code Ninja', desc: 'Ran code in the Sandbox', icon: '🥷' },
            { id: 'b4', title: 'Streak Warrior', desc: 'Active 3 days in a row', icon: '🔥' },
            { id: 'b5', title: 'Top Scholar', desc: 'Reached Level 5', icon: '👑' },
            { id: 'b6', title: 'Community Helper', desc: 'Posted in the Q&A Forum', icon: '💬' }
        ];
    }

    init() {
        if (!window.storageManager.getItem('db_v4')) {
            this.resetAll();
        }
    }

    getData(key) {
        return window.storageManager.getItem(key) || [];
    }

    setData(key, val) {
        window.storageManager.setItem(key, val);
    }

    resetAll() {
        this.setData('courses', this.DEFAULT_COURSES);
        this.setData('courseModules', this.DEFAULT_COURSE_MODULES);
        this.setData('recordings', this.DEFAULT_RECORDINGS);
        this.setData('materials', this.DEFAULT_MATERIALS);
        this.setData('announcements', this.DEFAULT_ANNOUNCEMENTS);
        this.setData('quizzes', this.DEFAULT_QUIZZES);
        this.setData('slips', this.DEFAULT_SLIPS);
        this.setData('users', this.DEFAULT_USERS);
        this.setData('activityLogs', this.DEFAULT_ACTIVITY_LOGS);
        this.setData('badges', this.DEFAULT_BADGES);
        this.setData('liveSessions', []);
        this.setData('coupons', []);
        this.setData('forumPosts', []);
        this.setData('mediaImages', []);
        this.setData('quizResults', []);
        this.setData('teacherApplications', this.DEFAULT_TEACHER_APPLICATIONS);
        this.setData('teachers', this.DEFAULT_TEACHERS);
        this.setData('teacherSessions', this.DEFAULT_TEACHER_SESSIONS);
        this.setData('teacherChatMessages', this.DEFAULT_TEACHER_CHAT_MESSAGES);
        this.setData('teacherApprovedModules', [
            { teacherEmail: 'teacher.perera@apexict.lk', moduleId: 'cm1' },
            { teacherEmail: 'teacher.perera@apexict.lk', moduleId: 'cm2' },
            { teacherEmail: 'teacher.perera@apexict.lk', moduleId: 'cm3' },
            { teacherEmail: 'teacher.nimali@apexict.lk', moduleId: 'cm1' },
            { teacherEmail: 'teacher.nimali@apexict.lk', moduleId: 'cm5' }
        ]);
        this.setData('adminTeacherChats', []);
        this.setData('teacherModuleVisibility', []);
        this.setData('homeworkSubmissions', []);
        this.setData('studentCertificates', []);
        this.setData('siteSettings', { name: 'Apex ICT Academy', tagline: 'Premier ICT & Computer Science Academy', timezone: 'Asia/Colombo', phone: '+94 77 123 4567', whatsapp: '+94 77 123 4567' });
        this.setData('paymentSettings', { bankName: 'Bank of Ceylon', accountName: 'Apex ICT Academy', accountNo: '0123456789', branch: 'Colombo Main', onlineGatewayEnabled: true, currency: 'LKR' });
        this.setData('xpSettings', { quizXP: 50, lessonXP: 10, streakXP: 20 });
        this.setData('singleSessionEnabled', false);
        this.setData('watermarkEnabled', false);
        this.setData('autoCertificate', false);
        this.setData('db_v4', true);
    }
}
window.db = new MockDB();
