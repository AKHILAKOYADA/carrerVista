# CareerVista - Campus Placement Management System

CareerVista is an intelligent campus placement management system that automates and simplifies the placement process using modern web technologies and machine learning techniques.

## 🚀 Features

- **Student Portal**
  - Student registration and profile management
  - Resume upload and management
  - Aptitude test taking
  - AI-powered placement probability scores
  - Job application tracking

- **Placement Officer Dashboard**
  - Student and company data management
  - Job posting and management
  - Performance analytics and insights
  - Interactive charts and visualizations

- **AI Integration**
  - Random Forest algorithm for placement probability prediction
  - Real-time score generation based on student profiles

## 🛠️ Tech Stack

- **Frontend**: React.js, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **ML Service**: Python, Flask
- **ML Model**: Random Forest (scikit-learn)

## 📁 Project Structure

```
carrerVista/
├── backend/          # Node.js/Express backend
├── frontend/         # React.js frontend
├── ml-service/       # Python Flask ML API
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- Python (v3.8 or higher)

### Installation

#### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MongoDB connection string
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install
npm start
```

#### ML Service Setup
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```

## 📝 Environment Variables

Create `.env` files in respective directories:

**Backend (.env)**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/careervista
JWT_SECRET=your_jwt_secret_key
ML_API_URL=http://localhost:5001
```

**ML Service (.env)**
```
PORT=5001
FLASK_ENV=development
```

## 📊 Features in Detail

### Student Features
- Register and login
- Upload and manage resumes
- Take aptitude tests
- View placement probability scores
- Browse and apply to jobs
- Track application status

### Admin Features
- Manage student records
- Manage company profiles
- Post and manage job opportunities
- View analytics and performance metrics
- Generate reports

### ML Model
- Predicts placement probability using Random Forest
- Considers academic performance, skills, test scores, and experience
- Returns probability scores for student profiles

## 🤝 Contributing

This is a project for campus placement management. Contributions are welcome!

## 📄 License

MIT License

