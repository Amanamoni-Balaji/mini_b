# Colab to VS Code Model Integration

This guide helps you integrate your scikit-learn RandomForest model trained in Colab with your VS Code project.

## Step 1: Export Model from Colab

1. Open your `Crop_recommendation.ipynb` in Colab
2. At the end of your notebook, add the following code to export your trained model:

```python
import pickle
from google.colab import files

# Replace 'model' with your actual trained model variable
with open('crop_model.pkl', 'wb') as f:
    pickle.dump(model, f)

files.download('crop_model.pkl')
```

3. Run the cell to download `crop_model.pkl`

## Step 2: Setup Local Model Server

1. Place the downloaded `crop_model.pkl` in your project root (`d:\anti_agro\agro-smart-guide\`)

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Start the model server:
```bash
python model_server.py
```

The server will run on `http://localhost:5000`

## Step 3: Test Integration

1. Start your React app:
```bash
npm run dev
```

2. The Supabase Edge Function will now try to use your trained model first, falling back to dataset-based recommendations if the local server isn't running.

## Production Deployment

For production, you'll need to deploy the Python model server to a cloud service like:
- Heroku
- Google Cloud Run
- AWS Lambda
- Azure Functions

Then update the Edge Function to call your deployed API instead of `http://localhost:5000`.

## Troubleshooting

- If the model server doesn't start, check that `crop_model.pkl` exists and dependencies are installed
- If predictions fail, verify your model's input features match the expected format (N, P, K, temperature, humidity, pH, rainfall)
- Check the server logs for any errors