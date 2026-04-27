from flask import Flask, request, jsonify
import pickle
import numpy as np
import os

app = Flask(__name__)

# Paths for model files
primary_model_path = 'crop_model.pkl'
legacy_model_path = 'model.pkl'
minmax_path = 'minmaxscaler.pkl'
stand_path = 'standscaler.pkl'

model = None
scaler_minmax = None
scaler_stand = None
def load_pickle(path):
    with open(path, 'rb') as f:
        return pickle.load(f)

if os.path.exists(primary_model_path):
    try:
        model = load_pickle(primary_model_path)
        print(f"Loaded model from {primary_model_path}")
    except Exception as e:
        print(f"Failed to load {primary_model_path}: {e}")

if model is None and os.path.exists(legacy_model_path):
    try:
        model = load_pickle(legacy_model_path)
        print(f"Loaded model from {legacy_model_path}")
    except Exception as e:
        print(f"Failed to load {legacy_model_path}: {e}")

if os.path.exists(stand_path):
    try:
        scaler_stand = load_pickle(stand_path)
        print(f"Loaded scaler from {stand_path}")
    except Exception as e:
        print(f"Failed to load {stand_path}: {e}")

if os.path.exists(minmax_path):
    try:
        scaler_minmax = load_pickle(minmax_path)
        print(f"Loaded scaler from {minmax_path}")
    except Exception as e:
        print(f"Failed to load {minmax_path}: {e}")

if model is None:
    print("Model file not found. Expected crop_model.pkl or model.pkl")
else:
    print("Model loaded successfully")

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None,
        'scaler_stand_loaded': scaler_stand is not None,
        'scaler_minmax_loaded': scaler_minmax is not None,
        'model_path': primary_model_path if os.path.exists(primary_model_path) else legacy_model_path if os.path.exists(legacy_model_path) else None,
        'scaler_stand_path': stand_path if os.path.exists(stand_path) else None,
        'scaler_minmax_path': minmax_path if os.path.exists(minmax_path) else None,
    })

# Crop labels (adjust based on your model's classes)
crop_labels = [
    'rice', 'maize', 'chickpea', 'kidneybeans', 'pigeonpeas',
    'mothbeans', 'mungbean', 'blackgram', 'lentil', 'pomegranate',
    'banana', 'mango', 'grapes', 'watermelon', 'muskmelon',
    'apple', 'orange', 'papaya', 'coconut', 'cotton',
    'jute', 'coffee'
]

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500

    try:
        data = request.json
        features = [
            float(data.get('nitrogen', 0)),
            float(data.get('phosphorus', 0)),
            float(data.get('potassium', 0)),
            float(data.get('temperature', 0)),
            float(data.get('humidity', 0)),
            float(data.get('ph', 0)),
            float(data.get('rainfall', 0))
        ]

        if scaler_minmax is not None:
            features = scaler_minmax.transform([features])[0]
        if scaler_stand is not None:
            features = scaler_stand.transform([features])[0]

        prediction = model.predict([features])[0]

        probabilities = None
        if hasattr(model, 'predict_proba'):
            try:
                probabilities = model.predict_proba([features])[0]
            except Exception:
                probabilities = None

        if probabilities is not None:
            top_indices = np.argsort(probabilities)[::-1][:3]
            recommendations = [
                {
                    'crop': crop_labels[idx],
                    'confidence': f"{probabilities[idx]*100:.1f}%"
                }
                for idx in top_indices
            ]
        else:
            top_index = int(prediction) if isinstance(prediction, (np.integer, int)) else 0
            recommendations = [{
                'crop': crop_labels[top_index],
                'confidence': 'N/A'
            }]

        top_crop = crop_labels[int(prediction)] if isinstance(prediction, (np.integer, int)) else str(prediction)

        return jsonify({
            'recommendations': recommendations,
            'top_crop': top_crop
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
