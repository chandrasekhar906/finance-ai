1. Project Title & Overview
Start with the name of your project and a brief "elevator pitch" of what it does.

Title: Finance.AI

Description: A full-stack financial diagnostic tool built to help users move beyond simple expense tracking by providing logic-based spending advice.

2. Key Features
Highlight what makes your application unique.

Health Matrix: An intelligent diagnostic tool that provides a 0–100 score on financial health based on your savings velocity.

Automated Audit Log: Automatically flags high-risk spending categories, such as when food expenses exceed 20% of your total salary.

Capital Allocation: A visual breakdown of how your capital is segmented across different spending categories.

Actionable Coaching: An AI Coaching Workspace that offers specific, logic-driven advice to help you reach your savings goals.

3. Technical Stack
Clearly list the technologies you used so recruiters can identify your skills immediately.

Frontend: React.js, Vite, Tailwind CSS.

Backend: FastAPI, Python, SQLAlchemy.

4. Visual Proof
Visuals are crucial for portfolio projects.

Add a Screenshot: Replace the Add a README placeholder in your repository by uploading your dashboard screenshot to the repository and linking it in the file using markdown: ![Finance.AI Dashboard](Screenshot 2026-06-28 210719.png).



5. Setup Instructions
Include a short "How to run" section so other developers can try your code.

List the commands to install dependencies and start the backend/frontend.
# Navigate to the backend directory
cd backend

# Create a virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev

# Run the backend server
uvicorn app.main:app --reload


