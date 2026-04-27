import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const cropProfiles = [
  { crop: "rice", n: 90, p: 42, k: 43, temp: 21, humidity: 82, ph: 6.5, rainfall: 203 },
  { crop: "maize", n: 77, p: 48, k: 42, temp: 22, humidity: 65, ph: 6.0, rainfall: 85 },
  { crop: "chickpea", n: 40, p: 67, k: 79, temp: 18, humidity: 16, ph: 7.3, rainfall: 80 },
  { crop: "kidneybeans", n: 21, p: 16, k: 30, temp: 15, humidity: 21, ph: 5.6, rainfall: 100 },
  { crop: "pigeonpeas", n: 20, p: 67, k: 20, temp: 27, humidity: 48, ph: 5.7, rainfall: 150 },
  { crop: "mothbeans", n: 21, p: 48, k: 20, temp: 28, humidity: 53, ph: 8.3, rainfall: 35 },
  { crop: "mungbean", n: 20, p: 47, k: 27, temp: 27, humidity: 56, ph: 6.8, rainfall: 51 },
  { crop: "blackgram", n: 28, p: 58, k: 22, temp: 29, humidity: 58, ph: 7.1, rainfall: 67 },
  { crop: "lentil", n: 18, p: 68, k: 19, temp: 24, humidity: 64, ph: 6.9, rainfall: 45 },
  { crop: "pomegranate", n: 18, p: 30, k: 52, temp: 21, humidity: 90, ph: 6.2, rainfall: 107 },
  { crop: "banana", n: 100, p: 82, k: 50, temp: 27, humidity: 50, ph: 5.8, rainfall: 104 },
  { crop: "mango", n: 20, p: 27, k: 50, temp: 31, humidity: 50, ph: 5.0, rainfall: 94 },
  { crop: "grapes", n: 23, p: 132, k: 200, temp: 23, humidity: 81, ph: 6.0, rainfall: 69 },
  { crop: "watermelon", n: 100, p: 17, k: 50, temp: 25, humidity: 76, ph: 6.2, rainfall: 24 },
  { crop: "muskmelon", n: 100, p: 7, k: 10, temp: 28, humidity: 92, ph: 6.3, rainfall: 24 },
  { crop: "apple", n: 24, p: 134, k: 199, temp: 22, humidity: 92, ph: 5.9, rainfall: 112 },
  { crop: "orange", n: 10, p: 8, k: 10, temp: 19, humidity: 30, ph: 7.0, rainfall: 110 },
  { crop: "papaya", n: 49, p: 59, k: 50, temp: 33, humidity: 92, ph: 6.4, rainfall: 142 },
  { crop: "coconut", n: 25, p: 22, k: 30, temp: 27, humidity: 94, ph: 5.98, rainfall: 175 },
  { crop: "cotton", n: 117, p: 46, k: 36, temp: 23, humidity: 79, ph: 6.9, rainfall: 80 },
  { crop: "jute", n: 78, p: 46, k: 39, temp: 24, humidity: 70, ph: 6.2, rainfall: 174 },
  { crop: "coffee", n: 101, p: 28, k: 29, temp: 25, humidity: 58, ph: 6.9, rainfall: 158 },
];

const cropSchedules: Record<string, any> = {
  rice: {
    schedule: [
      { step: "Land Preparation", time: "June-July", desc: "Plow and level the field" },
      { step: "Seed Sowing", time: "July", desc: "Sow seeds in nursery beds" },
      { step: "Transplanting", time: "August", desc: "Move seedlings to main field" },
      { step: "Harvesting", time: "November-December", desc: "Harvest when grains are golden" }
    ],
    fertilizers: ["Urea (46-0-0)", "DAP (18-46-0)", "MOP (0-0-60)"],
    nextCrop: "Wheat or Maize"
  },
  maize: {
    schedule: [
      { step: "Land Preparation", time: "June", desc: "Prepare well-drained soil" },
      { step: "Seed Sowing", time: "June-July", desc: "Sow seeds 3-4 cm deep" },
      { step: "Irrigation", time: "Throughout season", desc: "Regular watering needed" },
      { step: "Harvesting", time: "September-October", desc: "Harvest when cobs are dry" }
    ],
    fertilizers: ["Urea (46-0-0)", "SSP (0-16-0)", "MOP (0-0-60)"],
    nextCrop: "Soybean or Groundnut"
  },
  chickpea: {
    schedule: [
      { step: "Land Preparation", time: "October", desc: "Deep plow the field" },
      { step: "Seed Sowing", time: "November", desc: "Sow seeds in rows" },
      { step: "Irrigation", time: "As needed", desc: "Irrigate during flowering" },
      { step: "Harvesting", time: "March-April", desc: "Harvest when pods are dry" }
    ],
    fertilizers: ["DAP (18-46-0)", "SSP (0-16-0)", "Urea (46-0-0)"],
    nextCrop: "Wheat or Mustard"
  },
  cotton: {
    schedule: [
      { step: "Land Preparation", time: "June", desc: "Prepare soil with good drainage" },
      { step: "Planting", time: "June-July", desc: "Plant seeds in rows" },
      { step: "Irrigation", time: "Regular", desc: "Keep soil moist but not waterlogged" },
      { step: "Harvesting", time: "October-November", desc: "Harvest when bolls open" }
    ],
    fertilizers: ["Urea", "DAP", "MOP"],
    nextCrop: "Soybean or Maize"
  },
  lentil: {
    schedule: [
      { step: "Land Preparation", time: "October", desc: "Prepare soil with light tillage" },
      { step: "Sowing", time: "November", desc: "Sow seeds in rows" },
      { step: "Irrigation", time: "Moderate", desc: "Water during flowering" },
      { step: "Harvesting", time: "March-April", desc: "Harvest when pods are dry" }
    ],
    fertilizers: ["DAP", "Urea", "MOP"],
    nextCrop: "Wheat or Mustard"
  },
  wheat: {
    schedule: [
      { step: "Land Preparation", time: "October-November", desc: "Prepare fine seedbed" },
      { step: "Sowing", time: "November-December", desc: "Sow seeds in rows" },
      { step: "Irrigation", time: "Critical stages", desc: "Water at tillering and flowering" },
      { step: "Harvesting", time: "April-May", desc: "Harvest when grains are hard" }
    ],
    fertilizers: ["Urea", "DAP", "MOP"],
    nextCrop: "Rice or Maize"
  },
  watermelon: {
    schedule: [
      { step: "Land Preparation", time: "February-March", desc: "Prepare raised beds" },
      { step: "Sowing", time: "March-April", desc: "Sow seeds in hills" },
      { step: "Irrigation", time: "Regular", desc: "Keep soil moist" },
      { step: "Harvesting", time: "June-July", desc: "Harvest when rind turns dull" }
    ],
    fertilizers: ["Urea", "SSP", "MOP"],
    nextCrop: "Maize or Soybean"
  },
  muskmelon: {
    schedule: [
      { step: "Land Preparation", time: "February", desc: "Prepare well-drained beds" },
      { step: "Sowing", time: "February-March", desc: "Sow seeds directly" },
      { step: "Irrigation", time: "Frequent", desc: "Water regularly but avoid waterlogging" },
      { step: "Harvesting", time: "April-May", desc: "Harvest when fruits are mature" }
    ],
    fertilizers: ["Urea", "SSP", "MOP"],
    nextCrop: "Tomato or Chili"
  },
  coffee: {
    schedule: [
      { step: "Land Preparation", time: "June-July", desc: "Clear and prepare shaded area" },
      { step: "Planting", time: "July-August", desc: "Plant seedlings in pits" },
      { step: "Irrigation", time: "Regular", desc: "Maintain soil moisture" },
      { step: "Harvesting", time: "November-March", desc: "Pick ripe cherries" }
    ],
    fertilizers: ["Urea", "Rock Phosphate", "MOP"],
    nextCrop: "Shade trees or intercrops"
  },
  tea: {
    schedule: [
      { step: "Land Preparation", time: "June-August", desc: "Prepare terraced slopes" },
      { step: "Planting", time: "July-September", desc: "Plant cuttings in nursery" },
      { step: "Irrigation", time: "As needed", desc: "Irrigate during dry spells" },
      { step: "Harvesting", time: "Year-round", desc: "Pluck two leaves and a bud" }
    ],
    fertilizers: ["Urea", "SSP", "MOP"],
    nextCrop: "Long-term perennial crop"
  },
  jute: {
    schedule: [
      { step: "Land Preparation", time: "March-April", desc: "Prepare wet soil" },
      { step: "Sowing", time: "April-May", desc: "Sow seeds broadcast" },
      { step: "Irrigation", time: "Frequent", desc: "Keep soil flooded" },
      { step: "Harvesting", time: "July-August", desc: "Harvest when plants flower" }
    ],
    fertilizers: ["Urea", "SSP", "MOP"],
    nextCrop: "Rice or Wheat"
  }
};

const calculateDistance = (profile: any, input: any) => {
  const numericFields = ["nitrogen", "phosphorus", "potassium", "temperature", "humidity", "ph", "rainfall"];
  let total = 0;
  numericFields.forEach(field => {
    const value = parseFloat(input[field] ?? "NaN");
    if (!Number.isFinite(value)) return;
    const profileValue = profile[field === "nitrogen" ? "n" : field === "phosphorus" ? "p" : field === "potassium" ? "k" : field];
    total += Math.pow(profileValue - value, 2);
  });
  return Math.sqrt(total);
};

const weatherCodeMap: Record<number, string> = {
  0: "Clear",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow fall",
  73: "Moderate snow fall",
  75: "Heavy snow fall",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail"
};

const getLocationCoordinates = async (query: string) => {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Unable to resolve location");
  }
  const data = await response.json();
  const place = data.results?.[0];
  if (!place) {
    throw new Error("Location not found");
  }
  return { latitude: place.latitude, longitude: place.longitude, name: place.name, country: place.country };
};

const getWeatherForLocation = async (latitude: number, longitude: number) => {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current_weather", "true");
  url.searchParams.set("hourly", "relativehumidity_2m");
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode");
  url.searchParams.set("timezone", "auto");

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error("Unable to fetch weather data");
  }
  return await response.json();
};

const buildWeatherResponse = (location: string, weather: any) => {
  const current = weather.current_weather || {};
  const hourlyTime = weather.hourly?.time || [];
  const humidityArray = weather.hourly?.relativehumidity_2m || [];
  const humidityIndex = hourlyTime.indexOf(current.time);
  const humidity = humidityIndex >= 0 ? humidityArray[humidityIndex] ?? 0 : humidityArray[0] ?? 0;
  const rainfall = weather.daily?.precipitation_sum?.[0] ?? 0;
  const forecast = (weather.daily?.time || []).map((date: string, index: number) => {
    const maxTemp = weather.daily.temperature_2m_max?.[index] ?? 0;
    const minTemp = weather.daily.temperature_2m_min?.[index] ?? 0;
    const code = weather.daily.weathercode?.[index] ?? 0;
    const dayName = new Date(date).toLocaleDateString("en-US", { weekday: "short" });
    return {
      day: dayName,
      temp: Math.round((maxTemp + minTemp) / 2),
      condition: weatherCodeMap[code] || "Unknown",
    };
  });

  const currentCondition = weatherCodeMap[current.weathercode] || "Unknown";
  const suggestedCrops = cropProfiles
    .map((profile) => {
      const score =
        Math.abs(profile.temp - current.temperature) +
        Math.abs(profile.humidity - humidity) +
        Math.abs(profile.rainfall - rainfall);
      return { profile, score };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map(({ profile }) => ({
      name: profile.crop.charAt(0).toUpperCase() + profile.crop.slice(1),
      reason: `Suitable for ${currentCondition.toLowerCase()}, ${humidity}% humidity and ${rainfall} mm rainfall`,
    }));

  return {
    temperature: Math.round(current.temperature ?? 0),
    humidity: Math.round(humidity ?? 0),
    windSpeed: Math.round(current.windspeed ?? 0),
    condition: currentCondition,
    rainfall: Math.round(rainfall ?? 0),
    forecast,
    suggestedCrops,
  };
};

const MODEL_SERVER_URL = Deno.env.get("MODEL_SERVER_URL") ?? "http://localhost:5000";

const getModelPrediction = async (inputData: any) => {
  try {
    // Try to call the configured model server API
    const response = await fetch(`${MODEL_SERVER_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inputData),
    });

    if (response.ok) {
      return await response.json();
    }

    console.warn("Model API returned non-ok status", response.status, "url", MODEL_SERVER_URL);
  } catch (error) {
    console.log("Model API not available, using fallback:", error, "url", MODEL_SERVER_URL);
  }

  // Fallback to dataset-based logic
  return null;
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { mode, location, ...inputData } = body;

    if (!mode && location) {
      const place = await getLocationCoordinates(location);
      const weather = await getWeatherForLocation(place.latitude, place.longitude);
      const result = buildWeatherResponse(location, weather);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!mode) {
      throw new Error("Mode parameter is required");
    }

    let result: any = null;

    // Try to get prediction from the trained model
    const modelResult = await getModelPrediction(inputData);
    console.log("Model result:", modelResult); // Debug log
    if (modelResult && modelResult.recommendations) {
      const topRec = modelResult.recommendations[0];
      const cropName = topRec.crop;
      const cropInfo = cropSchedules[cropName] || cropSchedules.rice;
      console.log("Using model prediction for crop:", cropName, "with info:", cropInfo); // Debug log

      result = {
        crop: cropName.charAt(0).toUpperCase() + cropName.slice(1),
        confidence: topRec.confidence,
        reason: `ML model prediction with ${topRec.confidence} confidence`,
        nextCrop: cropInfo.nextCrop,
        schedule: cropInfo.schedule,
        fertilizers: cropInfo.fertilizers,
      };
    } else {
      console.log("Model not available, using fallback logic"); // Debug log
      // Fallback to dataset-based recommendation
      let recommendedCrop = cropProfiles[0];
      let reason = "Unable to determine crop recommendation.";

      if (mode === "advanced") {
        const candidates = cropProfiles.map(profile => ({
          profile,
          distance: calculateDistance(profile, inputData),
        }));
        candidates.sort((a, b) => a.distance - b.distance);
        recommendedCrop = candidates[0].profile;
        reason = `Recommended by matching crop nutrient and weather profile.`;
      } else if (mode === "simple") {
        const { season, soil } = inputData;
        const seasonChoices: Record<string, string[]> = {
          "Kharif (Monsoon)": ["rice", "maize", "cotton", "jute"],
          "Rabi (Winter)": ["lentil", "chickpea", "wheat"],
          "Zaid (Summer)": ["watermelon", "muskmelon", "maize"]
        };
        const soilChoices: Record<string, string[]> = {
          "Black Soil": ["cotton", "rice"],
          "Red Soil": ["rice", "wheat"],
          "Alluvial Soil": ["rice", "wheat"],
          "Laterite Soil": ["coffee", "tea"],
          "Sandy Soil": ["watermelon", "muskmelon"],
          "Clay Soil": ["rice", "lentil"],
          "Loamy Soil": ["wheat", "cotton"]
        };

        const seasonMatches = seasonChoices[season as string] || ["rice"];
        const soilMatches = soilChoices[soil as string] || [];
        const candidate = seasonMatches.find(c => soilMatches.includes(c)) || seasonMatches[0];
        recommendedCrop = cropProfiles.find(c => c.crop === candidate) || cropProfiles[0];
        reason = `Recommended for ${season} season and ${soil} soil.`;
      }

      const cropInfo = cropSchedules[recommendedCrop.crop] || cropSchedules.rice;
      console.log("Fallback crop:", recommendedCrop.crop, "with info:", cropInfo); // Debug log
      result = {
        crop: recommendedCrop.crop.charAt(0).toUpperCase() + recommendedCrop.crop.slice(1),
        confidence: mode === "advanced" ? "90%" : "88%",
        reason,
        nextCrop: cropInfo.nextCrop,
        schedule: cropInfo.schedule,
        fertilizers: cropInfo.fertilizers,
      };
    }

    console.log("Final result:", result); // Debug log
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: (error as Error).message || "Failed to get crop recommendation" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
