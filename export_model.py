# Add this to your Colab notebook to export the trained model

import pickle
from google.colab import files

# Assuming your trained model is stored in a variable called 'model'
# Replace 'model' with your actual model variable name

# Save the model to a pickle file
with open('crop_model.pkl', 'wb') as f:
    pickle.dump(model, f)

# Download the file
files.download('crop_model.pkl')

print("Model exported as crop_model.pkl")
print("Download the file and place it in your VS Code project root")