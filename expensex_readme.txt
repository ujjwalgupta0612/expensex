// ExpenseX – Expense Tracking and Split Calculation System

ExpenseX is a full-stack web application that allows 
- users to create groups, 
- track shared expenses, 
- split costs equally or custom, 
- and calculate settlements between members.

This project was built as a capstone project using modern full-stack technologies.

i) Here is the design & Architecture details

Frontend (React + Vite) → Vercel  
Backend (Node.js + Express) → Render  
Database → MongoDB 

expensex
- backend
	-	models
	-	routes
	- 	middleware
	-	server.js

- frontend
	-	src
		-	pages
		-	components
		- 	context
		- 	api
		
- expensex_readme.txt


ii) Technology Stack

a) Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router

b) Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (Password Hashing)
- Mocha / Chai (Testing)

c) Database
- MongoDB 
- Structured storage for users, groups, expenses, and settlements
- Indexing

d) Deployment
- Vercel (Frontend)
- Render (Backend)
- GitHub (for Version Control)


iii) Local Development Setup

a) Clone Repository

git clone https://github.com/yourusername/expensex.git
cd expensex

Example:
git clone https://github.com/ujjwalgupta0612/expensex.git

b) Backend Setup:

cd backend
npm install

c) .env file contents
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expensex
JWT_SECRET=supersecretkey

d) start backend
npm run dev

it runs:
http://localhost:5000

e) Frontend Setup
cd ../frontend
npm install
npm run dev

it runs:
http://localhost:5173


~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
ExpenseX is having following features:

- User Registration & Login (JWT Auth)
- Able to Create Groups
- Add Members via Email
- Add Expenses (Equally / Custom Split)
- Settlement Calculation
- Summary report by per member
- Export expense report in CSV format 
- Export expense report in pdf format
- Dashboard Stats


~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Settlement Logic:

- Balances are calculated by:
- Adding total paid by each member
- Subtracting their share from expenses
- Generating creditor/debtor pairs
- Computing optimized settlements



~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
Future Improvements

- Payment Integration
- Graphical dashboard analytics
- Real-time updates 
- Mobile app version
- Role-based access control
