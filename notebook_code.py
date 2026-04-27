from google.colab import files
uploaded = files.upload()

import pandas as pd
import numpy as np

crop=pd.read_csv("Crop_recommendation.csv")

crop.head()

crop.shape

crop.info()

crop.isnull().sum()

crop.duplicated().sum()

crop.describe()

crop.drop('label', axis=1).corr()

import seaborn as sns
sns.heatmap(crop.drop('label', axis=1).corr(), annot=True, cbar=True)

crop.label.value_counts()

crop['label'].unique().size

import matplotlib.pyplot as plt
sns.distplot(crop['P'])
plt.show()

import matplotlib.pyplot as plt
sns.distplot(crop['N'])
plt.show()

crop.label.unique()

# This cell is now redundant as its logic has been moved to cell b8dd1b9d.
# Please execute cell b8dd1b9d instead.

crop.head()

import pandas as pd
crop = pd.read_csv("Crop_recommendation.csv")

crop_dict={
    'rice':1, 'maize':2, 'chickpea':3, 'kidneybeans':4, 'pigeonpeas':5,
    'mothbeans':6, 'mungbean':7, 'blackgram':8, 'lentil':9, 'pomegranate':10,
    'banana':11, 'mango':12, 'grapes':13, 'watermelon':14, 'muskmelon':15,
    'apple':16, 'orange':17, 'papaya':18, 'coconut':19, 'cotton':20,
    'jute':21, 'coffee':22
}

# Clean the 'label' column by stripping whitespace and converting to lowercase
crop['label'] = crop['label'].str.strip().str.lower()

# Ensure dictionary keys are lowercase
crop_dict_lower = {k.lower(): v for k, v in crop_dict.items()}

# Remap the 'label' column with the cleaned dictionary
crop['label'] = crop['label'].map(crop_dict_lower)

# Display the head to verify the changes
display(crop.head())

crop.head()

crop.label.unique()

crop.label.value_counts()

X=crop.drop('label',axis=1)
y=crop['label']

X.head()

y.head()

from sklearn.model_selection import train_test_split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

X_train.shape

from sklearn.preprocessing import MinMaxScaler
mx = MinMaxScaler()
X_train = mx.fit_transform(X_train)
X_test = mx.transform(X_test)

X_train

from sklearn.preprocessing import StandardScaler
sc = StandardScaler()
sc.fit(X_train)
X_train = sc.fit_transform(X_train)
X_test = sc.transform(X_test)

from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import GaussianNB
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier,ExtraTreeClassifier
from sklearn.ensemble import RandomForestClassifier,BaggingClassifier,AdaBoostClassifier,GradientBoostingClassifier
from sklearn.metrics import accuracy_score

models={
    'LogisticRegression':LogisticRegression(),
    'GaussianNB':GaussianNB(),
    'SVC':SVC(),
    'KNeighborsClassifier':KNeighborsClassifier(),
    'DecisionTreeClassifier':DecisionTreeClassifier(),
    'ExtraTreeClassifier':ExtraTreeClassifier(),
    'RandomForestClassifier':RandomForestClassifier(),
    'BaggingClassifier':BaggingClassifier(),
    'AdaBoostClassifier':AdaBoostClassifier(),
    'GradientBoostingClassifier':GradientBoostingClassifier()

}

for name, model in models.items():
    model.fit(X_train,y_train)
    y_pred = model.predict(X_test)
    score=accuracy_score(y_test,y_pred)
    print(f"{name} model with accuracy : {score}")

randclf=RandomForestClassifier()
randclf.fit(X_train,y_train)
y_pred=randclf.predict(X_test)
accuracy_score(y_test,y_pred)

crop.columns

def recommendation(N, P, K, temperature, humidity, ph, rainfall):
  # Create a NumPy array from the input parameters
  input_data = np.array([[N, P, K, temperature, humidity, ph, rainfall]])

  # Convert to DataFrame with feature names to avoid the UserWarning
  # X is the original DataFrame from which columns were taken, so X.columns has the feature names
  feature_names = X.columns
  input_df = pd.DataFrame(input_data, columns=feature_names)

  # Apply MinMaxScaler (using transform, as it was already fitted on X_train)
  mx_features = mx.transform(input_df)

  # Apply StandardScaler (using transform, as it was already fitted on X_train)
  sc_mx_features = sc.transform(mx_features)

  # Make prediction using the trained RandomForestClassifier
  prediction = randclf.predict(sc_mx_features)

  # Return the first (and only) prediction
  return prediction[0]

crop.head()

N = 90
P = 42
K = 43
temperature = 20.879744
humidity = 82.002744
ph = 6.502985
rainfall = 202.935536

# Prepare the input features as a 2D array for transformation
input_features = np.array([[N, P, K, temperature, humidity, ph, rainfall]])

# Convert to DataFrame with feature names to avoid the UserWarning
# Get feature names from the original X DataFrame
feature_names = X.columns
input_df = pd.DataFrame(input_features, columns=feature_names)

# Apply MinMaxScaler (using transform, as it was already fitted on X_train)
mx_features = mx.transform(input_df)

# Apply StandardScaler (using transform, as it was already fitted on X_train)
sc_mx_features = sc.transform(mx_features)

# Make prediction using the trained RandomForestClassifier
predict = randclf.predict(sc_mx_features)

# Print the predicted label
print(predict[0])

N = 90
P = 42
K = 43
temperature = 20.879744
humidity = 82.002744
ph = 6.502985
rainfall = 202.935536

predict=recommendation(N, P, K, temperature, humidity, ph, rainfall)
print(predict)

predict

import pickle
pickle.dump(randclf,open('model.pkl','wb'))
pickle.dump(mx,open('minmaxscaler.pkl','wb'))
pickle.dump(sc,open('standscaler.pkl','wb'))

files.download('model.pkl')
files.download('minmaxscaler.pkl')
files.download('standscaler.pkl')

pip install xgboost

from xgboost import XGBClassifier

# Adjust y_train and y_test to be zero-indexed
y_train_adjusted = y_train - 1
y_test_adjusted = y_test - 1

model=XGBClassifier()
model.fit(X_train,y_train_adjusted)
y_pred=model.predict(X_test)
accuracy_score(y_test_adjusted,y_pred)

from xgboost import XGBClassifier

# Adjust y_train and y_test to be zero-indexed
y_train_adjusted = y_train - 1
y_test_adjusted = y_test - 1

model=XGBClassifier()
model.fit(X_train,y_train_adjusted)
print(model.score(X_test, y_test_adjusted))

