import csv
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MinMaxScaler, StandardScaler
from sklearn.ensemble import RandomForestClassifier

# Load the dataset
print("Loading dataset...")
crop_dict = {
    'rice':1, 'maize':2, 'chickpea':3, 'kidneybeans':4, 'pigeonpeas':5,
    'mothbeans':6, 'mungbean':7, 'blackgram':8, 'lentil':9, 'pomegranate':10,
    'banana':11, 'mango':12, 'grapes':13, 'watermelon':14, 'muskmelon':15,
    'apple':16, 'orange':17, 'papaya':18, 'coconut':19, 'cotton':20,
    'jute':21, 'coffee':22
}
crop_dict_lower = {k.lower(): v for k, v in crop_dict.items()}

X_data = []
y_data = []

with open("dataset/Crop_recommendation.csv", "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        features = [
            float(row['N']),
            float(row['P']),
            float(row['K']),
            float(row['temperature']),
            float(row['humidity']),
            float(row['ph']),
            float(row['rainfall'])
        ]
        X_data.append(features)
        
        label = row['label'].strip().lower()
        y_data.append(crop_dict_lower[label])

X = np.array(X_data)
y = np.array(y_data)

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Scale
mx = MinMaxScaler()
X_train_mx = mx.fit_transform(X_train)
X_test_mx = mx.transform(X_test)

sc = StandardScaler()
X_train_sc = sc.fit_transform(X_train_mx)
X_test_sc = sc.transform(X_test_mx)

# Train Random Forest
print("Training RandomForestClassifier...")
randclf = RandomForestClassifier()
randclf.fit(X_train_sc, y_train)

# Save
print("Saving models...")
with open('model.pkl', 'wb') as f:
    pickle.dump(randclf, f)
with open('minmaxscaler.pkl', 'wb') as f:
    pickle.dump(mx, f)
with open('standscaler.pkl', 'wb') as f:
    pickle.dump(sc, f)

print("Done! Exported model.pkl, minmaxscaler.pkl, standscaler.pkl")
