# ML Service - CareerVista

Python Flask API for machine learning predictions using Random Forest algorithm.

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

4. Run the service:
```bash
python app.py
```

The service will run on `http://localhost:5001` by default.

## API Endpoints

### Health Check
- **GET** `/api/health`
  - Returns service status

### Predict Placement Probability
- **POST** `/api/predict`
  - Request body:
    ```json
    {
      "cgpa": 8.5,
      "aptitudeScore": 75,
      "year": 4,
      "skillsCount": 5,
      "applicationsCount": 3
    }
    ```
  - Response:
    ```json
    {
      "probability": 82.5,
      "features": {...}
    }
    ```

### Retrain Model
- **POST** `/api/retrain`
  - Retrains the Random Forest model
  - Admin function

## Model

The service uses a Random Forest Regressor to predict placement probability (0-100%) based on:
- CGPA (0-10)
- Aptitude Score (0-100%)
- Year (1-4)
- Skills Count
- Applications Count

The model is trained on startup if no saved model exists and is saved to `placement_model.pkl`.

