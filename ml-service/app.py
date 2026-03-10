from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.ensemble import RandomForestRegressor
import pandas as pd
import numpy as np
import joblib
import os
from dotenv import load_dotenv
import spacy
from pypdf import PdfReader
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

load_dotenv()

app = Flask(__name__)
CORS(app)

# Load spacy model
try:
    nlp = spacy.load("en_core_web_sm")
except:
    # Fallback if model not downloaded
    nlp = None

# Load or train the model
MODEL_PATH = 'placement_model.pkl'

def train_model():
    """Train a Random Forest model for placement probability prediction"""
    # Sample training data (in production, this would come from your database)
    # Features: CGPA, Aptitude Score, Year, Skills Count, Applications Count
    # Target: Placement Probability (0-100)
    
    np.random.seed(42)
    n_samples = 500
    
    # Generate synthetic training data
    data = {
        'cgpa': np.random.uniform(6.0, 10.0, n_samples),
        'aptitudeScore': np.random.uniform(40, 100, n_samples),
        'year': np.random.randint(1, 5, n_samples),
        'skillsCount': np.random.randint(0, 15, n_samples),
        'applicationsCount': np.random.randint(0, 10, n_samples),
    }
    
    df = pd.DataFrame(data)
    
    # Generate target (placement probability) based on features
    # Higher CGPA, aptitude score, skills, and applications lead to higher probability
    df['placementProbability'] = (
        df['cgpa'] * 5 +
        df['aptitudeScore'] * 0.3 +
        df['year'] * 2 +
        df['skillsCount'] * 1.5 +
        df['applicationsCount'] * 1 +
        np.random.normal(0, 5, n_samples)  # Add some noise
    )
    
    # Normalize to 0-100 range
    df['placementProbability'] = np.clip(df['placementProbability'], 0, 100)
    
    # Prepare features and target
    features = ['cgpa', 'aptitudeScore', 'year', 'skillsCount', 'applicationsCount']
    X = df[features]
    y = df['placementProbability']
    
    # Train Random Forest model
    model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        random_state=42,
        n_jobs=-1
    )
    
    model.fit(X, y)
    
    # Save the model
    joblib.dump(model, MODEL_PATH)
    print(f"Model trained and saved to {MODEL_PATH}")
    
    return model

def load_model():
    """Load the trained model or train a new one if it doesn't exist"""
    if os.path.exists(MODEL_PATH):
        try:
            model = joblib.load(MODEL_PATH)
            print(f"Model loaded from {MODEL_PATH}")
            return model
        except Exception as e:
            print(f"Error loading model: {e}. Training new model...")
            return train_model()
    else:
        print(f"Model not found. Training new model...")
        return train_model()

# Helper functions for Resume Parsing
def extract_text_from_pdf(pdf_file):
    reader = PdfReader(pdf_file)
    text = ""
    for page in reader.pages:
        text += page.extract_text()
    return text

def parse_resume(text):
    if not nlp:
        return {"skills": [], "experience": "Unknown"}
    
    doc = nlp(text)
    
    # Simple skill extraction (can be improved with a skill database)
    # For now, look for common tech keywords
    tech_keywords = [
        "python", "java", "javascript", "react", "node", "sql", "mongodb", 
        "html", "css", "docker", "aws", "git", "machine learning", "ai",
        "flask", "django", "express", "angular", "vue", "typescript"
    ]
    
    found_skills = []
    text_lower = text.lower()
    for skill in tech_keywords:
        if skill in text_lower:
            found_skills.append(skill)
            
    # Extract entities (like organizations, names etc)
    entities = [(ent.text, ent.label_) for ent in doc.ents]
    
    return {
        "skills": list(set(found_skills)),
        "entities": entities[:10], # Show some entities
        "summary": text[:200] + "..."
    }

def match_resume_to_job(resume_text, job_description):
    texts = [resume_text, job_description]
    cv = CountVectorizer()
    count_matrix = cv.fit_status_transform(texts)
    similarity = cosine_similarity(count_matrix)
    return round(float(similarity[0][1]) * 100, 2)

@app.route('/api/resume/parse-and-match', methods=['POST'])
def resume_parse_and_match():
    try:
        if 'resume' not in request.files:
            return jsonify({"error": "No resume file uploaded"}), 400
            
        resume_file = request.files['resume']
        job_description = request.form.get('job_description', '')
        
        if not resume_file.filename.endswith('.pdf'):
            return jsonify({"error": "Only PDF files are supported"}), 400
            
        # Extract and parse
        resume_text = extract_text_from_pdf(resume_file)
        parsed_data = parse_resume(resume_text)
        
        # Match
        match_score = 0
        if job_description:
            match_score = match_resume_to_job(resume_text, job_description)
            
        return jsonify({
            "success": True,
            "parsed_data": parsed_data,
            "match_score": match_score
        })
        
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 500

# Load model on startup
model = load_model()

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'message': 'ML Service is running',
        'model_loaded': model is not None
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    """Predict placement probability for a student"""
    try:
        data = request.get_json()
        
        # Validate input data
        required_fields = ['cgpa', 'aptitudeScore', 'year', 'skillsCount', 'applicationsCount']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    'error': f'Missing required field: {field}'
                }), 400
        
        # Prepare feature vector
        features = np.array([[
            float(data['cgpa']),
            float(data['aptitudeScore']),
            int(data['year']),
            int(data['skillsCount']),
            int(data['applicationsCount'])
        ]])
        
        # Make prediction
        prediction = model.predict(features)[0]
        
        # Ensure prediction is between 0 and 100
        probability = max(0, min(100, float(prediction)))
        
        return jsonify({
            'probability': round(probability, 2),
            'features': {
                'cgpa': data['cgpa'],
                'aptitudeScore': data['aptitudeScore'],
                'year': data['year'],
                'skillsCount': data['skillsCount'],
                'applicationsCount': data['applicationsCount']
            }
        })
        
    except Exception as e:
        return jsonify({
            'error': 'Prediction failed',
            'message': str(e)
        }), 500

@app.route('/api/retrain', methods=['POST'])
def retrain():
    """Retrain the model (admin function)"""
    try:
        global model
        model = train_model()
        return jsonify({
            'message': 'Model retrained successfully'
        })
    except Exception as e:
        return jsonify({
            'error': 'Retraining failed',
            'message': str(e)
        }), 500


# Question Bank for "AI" Generation
QUESTION_BANK = {
    'python': [
        {'q': 'What is the difference between list and tuple?', 'category': 'technical'},
        {'q': 'Explain decorators in Python.', 'category': 'technical'},
        {'q': 'What are generators in Python?', 'category': 'technical'},
        {'q': 'How is memory managed in Python?', 'category': 'technical'},
        {'q': 'What is the purpose of the "self" keyword?', 'category': 'technical'},
        {'q': 'What is the output of print(2 ** 3)?', 'options': ['5', '6', '8', '9'], 'answer': 2, 'type': 'aptitude'}
    ],
    'react': [
        {'q': 'What are hooks in React?', 'category': 'technical'},
        {'q': 'Explain the Virtual DOM.', 'category': 'technical'},
        {'q': 'What is the difference between functional and class components?', 'category': 'technical'},
        {'q': 'Explain the use of useEffect hook.', 'category': 'technical'},
        {'q': 'What is Prop Drilling?', 'category': 'technical'},
        {'q': 'Which method is used to update state?', 'options': ['setState', 'updateState', 'changeState', 'modState'], 'answer': 0, 'type': 'aptitude'}
    ],
    'javascript': [
        {'q': 'Explain closures in JavaScript.', 'category': 'technical'},
        {'q': 'What is the difference between == and ===?', 'category': 'technical'},
        {'q': 'What is Hoisting?', 'category': 'technical'},
        {'q': 'Explain Promises and async/await.', 'category': 'technical'},
        {'q': 'What is the event prototype chain?', 'category': 'technical'},
        {'q': 'What is typeof []?', 'options': ['array', 'object', 'list', 'undefined'], 'answer': 1, 'type': 'aptitude'}
    ],
    'java': [
        {'q': 'Explain the difference between JDK, JRE, and JVM.', 'category': 'technical'},
        {'q': 'What is the difference between an Interface and an Abstract class?', 'category': 'technical'},
        {'q': 'Explain the concept of Polymorphism in Java.', 'category': 'technical'},
        {'q': 'What is Garbage Collection in Java?', 'category': 'technical'},
        {'q': 'What are checked vs unchecked exceptions?', 'category': 'technical'},
        {'q': 'What is the default value of a boolean variable in Java?', 'options': ['true', 'false', '0', 'null'], 'answer': 1, 'type': 'aptitude'},
        {'q': 'Which keyword is used to inherit a class in Java?', 'options': ['implements', 'extends', 'inherits', 'using'], 'answer': 1, 'type': 'aptitude'}
    ],
    'sql': [
        {'q': 'What is the difference between WHERE and HAVING clause?', 'category': 'technical'},
        {'q': 'Explain Joins in SQL.', 'category': 'technical'},
        {'q': 'What is a Primary Key vs Foreign Key?', 'category': 'technical'},
        {'q': 'What is normalization in databases?', 'category': 'technical'},
        {'q': 'Explain the difference between DELETE and TRUNCATE.', 'category': 'technical'},
        {'q': 'Which SQL command is used to remove all records from a table?', 'options': ['DELETE', 'DROP', 'TRUNCATE', 'REMOVE'], 'answer': 2, 'type': 'aptitude'}
    ],
    'hr': [
        {'q': 'Tell me about yourself.', 'category': 'hr'},
        {'q': 'Why do you want to join this company?', 'category': 'hr'},
        {'q': 'What are your key strengths and weaknesses?', 'category': 'hr'},
        {'q': 'Describe a challenging situation and how you handled it.', 'category': 'hr'},
        {'q': 'Where do you see yourself in 5 years?', 'category': 'hr'},
        {'q': 'Why should we hire you?', 'category': 'hr'},
        {'q': 'How do you handle conflict in a team?', 'category': 'hr'}
    ],
    'general': [
        {'q': 'If a train travels 60km/h, how far does it go in 30 mins?', 'options': ['15km', '30km', '60km', '120km'], 'answer': 1, 'type': 'aptitude'},
        {'q': 'A shopkeeper sold an item for $120 with a 20% profit. What was the cost price?', 'options': ['$100', '$96', '$80', '$110'], 'answer': 0, 'type': 'aptitude'},
        {'q': 'What is the next number in the series: 2, 6, 12, 20, ...?', 'options': ['28', '30', '32', '36'], 'answer': 1, 'type': 'aptitude'}
    ],
    'math': [
        {'q': 'What is 15% of 200?', 'options': ['20', '30', '40', '50'], 'answer': 1, 'type': 'aptitude'},
        {'q': 'Solve for x: 2x + 10 = 26', 'options': ['8', '12', '16', '10'], 'answer': 0, 'type': 'aptitude'},
        {'q': 'What is the square root of 144?', 'options': ['10', '11', '12', '13'], 'answer': 2, 'type': 'aptitude'},
        {'q': 'If a triangle has angles 90 and 45, what is the third angle?', 'options': ['35', '45', '55', '65'], 'answer': 1, 'type': 'aptitude'},
        {'q': 'What is 5! (5 factorial)?', 'options': ['60', '100', '120', '150'], 'answer': 2, 'type': 'aptitude'},
        {'q': 'If x=3 and y=4, what is x^2 + y^2?', 'options': ['7', '25', '12', '49'], 'answer': 1, 'type': 'aptitude'}
    ]
}

@app.route('/api/generate-questions', methods=['POST'])
def generate_questions():
    """Generate aptitude and interview questions based on job description or custom prompt"""
    try:
        import random
        data = request.get_json()
        
        # Can accept 'title'/'skills' (from job) OR 'prompt' (from AI Test Builder)
        prompt = data.get('prompt', '').lower()
        job_title = data.get('title', '').lower()
        skills = [s.lower() for s in data.get('skills', [])]
        
        search_text = f"{prompt} {job_title} {' '.join(skills)}".lower()
        
        # Determine relevant categories based on matching keywords
        relevant_categories = []
        for category in QUESTION_BANK.keys():
            if category in search_text:
                relevant_categories.append(category)
        
        # Default fallback
        if not relevant_categories:
            relevant_categories = ['general', 'math']

        # 1. Generate Aptitude Questions
        aptitude_pool = []
        for cat in relevant_categories:
            if cat in QUESTION_BANK:
                # Add all aptitude questions from matched categories
                aptitude_pool.extend([q for q in QUESTION_BANK[cat] if q.get('type') == 'aptitude'])
        
        # Always mix in some math/general for variety if needed
        if 'math' not in relevant_categories:
            aptitude_pool.extend(QUESTION_BANK['math'])
        if 'general' not in relevant_categories:
            aptitude_pool.extend([q for q in QUESTION_BANK['general'] if q.get('type') == 'aptitude'])
        
        # Shuffle and select 10 unique questions
        random.shuffle(aptitude_pool)
        selected_aptitude = []
        seen_q = set()
        for q in aptitude_pool:
            if q['q'] not in seen_q:
                # Ensure structure is consistent: {question, options, correctAnswer}
                # Mapping 'answer' index back to text for consistent frontend usage if needed
                # Actually, the model uses 'correctAnswer' as the text. Let's adapt.
                selected_aptitude.append({
                    'question': q['q'],
                    'options': q['options'],
                    'correctAnswer': q['answer'],
                    'marks': 1
                })
                seen_q.add(q['q'])
            if len(selected_aptitude) >= 10:
                break
        
        # If still less than 10 (unlikely with general pool), pad with more general
        if len(selected_aptitude) < 10:
            for q in QUESTION_BANK['general']:
                 if q['q'] not in seen_q:
                    selected_aptitude.append({
                        'question': q['q'],
                        'options': q['options'],
                        'correctAnswer': q['answer'],
                        'marks': 1
                    })
                    seen_q.add(q['q'])
                 if len(selected_aptitude) >= 10: break

        # 2. Generate Interview Questions (mainly for job assessment, but kept for completeness)
        tech_interview_pool = []
        for cat in relevant_categories:
            if cat in QUESTION_BANK:
                tech_interview_pool.extend([q for q in QUESTION_BANK[cat] if q.get('category') == 'technical'])
        
        hr_interview_pool = QUESTION_BANK['hr']
        random.shuffle(tech_interview_pool)
        random.shuffle(hr_interview_pool)

        selected_interview = tech_interview_pool[:3] + hr_interview_pool[:2]
        random.shuffle(selected_interview)

        return jsonify({
            'aptitude': selected_aptitude,
            'interview': [{'q': q['q'], 'category': q.get('category', 'technical')} for q in selected_interview]
        })
        
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    app.run(debug=True, host='0.0.0.0', port=port)

