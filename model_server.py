from flask import Flask, request, jsonify
import pickle
import numpy as np
import os

app = Flask(__name__)

# Load the model
model_path = 'crop_model.pkl'
if os.path.exists(model_path):
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    print("Model loaded successfully")
else:
    print(f"Model file {model_path} not found")
    model = None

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

        prediction = model.predict([features])[0]
        probabilities = model.predict_proba([features])[0]

        # Get top 3 predictions
        top_indices = np.argsort(probabilities)[::-1][:3]
        recommendations = [
            {
                'crop': crop_labels[idx],
                'confidence': f"{probabilities[idx]*100:.1f}%"
            }
            for idx in top_indices
        ]

        return jsonify({
            'recommendations': recommendations,
            'top_crop': crop_labels[prediction]
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)