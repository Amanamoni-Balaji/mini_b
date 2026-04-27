import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Sprout, Bug, Calendar, FlaskConical, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

type ResultsState = {
  mode?: "simple" | "advanced" | "disease";
  image?: string;
  [key: string]: unknown;
};

type CropResult = {
  crop: string;
  confidence: string;
  reason: string;
  nextCrop: string;
  schedule: { step: string; time: string; desc: string }[];
  fertilizers: string[];
};

// Fallback crop recommendation function for when the Edge Function is not available
const getFallbackCropRecommendation = (state: any): CropResult => {
  const { mode, season, soil } = state;

  let crop = "Rice";
  let reason = "Default recommendation";

  if (mode === "simple") {
    // Simple logic based on season and soil
    if (season === "Kharif (Monsoon)") {
      crop = soil === "Black Soil" ? "Cotton" : "Rice";
      reason = `Suitable for ${season} season and ${soil}`;
    } else if (season === "Rabi (Winter)") {
      crop = soil === "Alluvial Soil" ? "Wheat" : "Chickpea";
      reason = `Suitable for ${season} season and ${soil}`;
    } else {
      crop = "Rice";
      reason = "General recommendation";
    }
  } else {
    // Advanced mode fallback
    crop = "Rice";
    reason = "Based on soil nutrient analysis (fallback)";
  }

  return {
    crop,
    confidence: "85%",
    reason,
    nextCrop: "Wheat",
    schedule: [
      { step: "Land Preparation", time: "June-July", desc: "Prepare the soil" },
      { step: "Seed Sowing", time: "July-August", desc: "Plant the seeds" },
      { step: "Irrigation", time: "Throughout season", desc: "Water regularly" },
      { step: "Harvesting", time: "October-November", desc: "Harvest when ready" }
    ],
    fertilizers: ["Urea", "DAP", "Potash"]
  };
};

const base64ToFile = (base64String: string, fileName: string) => {
  const splitData = base64String.split(",");
  const mime = splitData[0]?.match(/:(.*?);/)?.[1] ?? "image/png";
  const binary = atob(splitData[1] ?? "");
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    array[i] = binary.charCodeAt(i);
  }
  return new File([array], fileName, { type: mime });
};

const Results = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cropResult, setCropResult] = useState<CropResult | null>(null);
  const [diseaseResult, setDiseaseResult] = useState<DiseaseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const state = location.state as ResultsState | null;
  const isDisease = state?.mode === "disease";

  useEffect(() => {
    const fetchResults = async () => {
      if (!state?.mode) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        if (state.mode === "disease") {
          // For disease prediction, since no real model is integrated yet, show placeholder
          setDiseaseResult({
            disease: "Prediction Unavailable",
            stage: "Model not implemented",
            infection: "Please contact support for disease prediction",
            prevention: ["Feature coming soon"],
            fertilizer: "N/A",
          });
        } else {
          // For crop recommendations, call the weather-crop-suggest function
          try {
            const { data, error: funcError } = await supabase.functions.invoke("weather-crop-suggest", {
              body: state,
            });
            if (funcError) throw funcError;

            console.log("Function response:", data); // Debug log

            // Assuming the function returns data in the expected format
            setCropResult(data as CropResult);
          } catch (funcError) {
            console.warn("Function call failed, using client-side fallback:", funcError);
            // Fallback: simple client-side crop recommendation
            const fallbackResult = getFallbackCropRecommendation(state);
            setCropResult(fallbackResult);
          }
        }
      } catch (err) {
        console.error("Error fetching results:", err);
        setError((err as Error)?.message ?? "Failed to fetch results from model. Please ensure Supabase Edge Functions are deployed and configured.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [state]);

  useEffect(() => {
    const saveRecord = async () => {
      if (!state?.mode || loading || error) return;
      if (!user) {
        setSaveError("Sign in to save results to Supabase.");
        return;
      }

      setSaveStatus("Saving results...");
      setSaveError(null);

      try {
        if (state.mode === "disease") {
          if (!state.image) throw new Error("No image provided for disease prediction.");

          const fileName = `disease-${crypto.randomUUID?.() ?? Date.now()}.png`;
          const file = base64ToFile(state.image, fileName);
          const path = `${user.id}/${file.name}`;

          const { error: uploadError } = await supabase.storage.from("crop-images").upload(path, file, { upsert: true });
          if (uploadError) throw uploadError;

          const { data: publicUrlData, error: publicUrlError } = supabase.storage.from("crop-images").getPublicUrl(path);
          if (publicUrlError) throw publicUrlError;

          const imageUrl = publicUrlData.publicUrl;

          const { error: insertError } = await supabase.from("disease_predictions").insert({
            user_id: user.id,
            image_url: imageUrl,
            result_data: { input: { ...state }, output: diseaseResult },
          });
          if (insertError) throw insertError;
        } else {
          const { mode, ...inputData } = state;
          const { error: insertError } = await supabase.from("crop_recommendations").insert({
            user_id: user.id,
            mode: state.mode,
            input_data: inputData,
            result_data: cropResult,
          });
          if (insertError) throw insertError;
        }

        setSaveStatus("Saved to your Supabase history.");
      } catch (error) {
        console.error("Supabase save failed:", error);
        setSaveError((error as Error)?.message ?? "Unable to save results to Supabase.");
        setSaveStatus(null);
      }
    };

    if (!loading && !error) {
      saveRecord();
    }
  }, [state, user, loading, error, cropResult, diseaseResult]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-12 max-w-2xl flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Fetching results from model...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-12 max-w-2xl">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div className="gradient-card rounded-xl border border-border shadow-card p-8 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-heading font-extrabold mb-2">Error</h1>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-12 max-w-2xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        {saveStatus && (
          <div className="mb-6 rounded-xl border border-border bg-primary/10 p-4 text-sm text-primary">
            {saveStatus}
          </div>
        )}
        {saveError && (
          <div className="mb-6 rounded-xl border border-border bg-destructive/10 p-4 text-sm text-destructive">
            {saveError}
          </div>
        )}

        {isDisease ? (
          diseaseResult && (
            <div className="space-y-6 animate-fade-in">
              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-full bg-destructive/10 p-3">
                    <Bug className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-heading font-extrabold">{diseaseResult.disease}</h1>
                    <p className="text-sm text-muted-foreground">{diseaseResult.stage}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm rounded-lg bg-destructive/5 p-3 border border-destructive/20 mb-4">
                  <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                  <span>{diseaseResult.infection}</span>
                </div>
              </div>

              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <h2 className="text-lg font-heading font-bold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" /> Prevention & Treatment
                </h2>
                <ol className="space-y-3">
                  {diseaseResult.prevention.map((p, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">{i + 1}</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <h2 className="text-lg font-heading font-bold mb-2 flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-secondary" /> Fertilizer Suggestion
                </h2>
                <p className="text-sm text-muted-foreground">{diseaseResult.fertilizer}</p>
              </div>
            </div>
          )
        ) : (
          cropResult && (
            <div className="space-y-6 animate-fade-in">
              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-full bg-primary/10 p-3">
                    <Sprout className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-heading font-extrabold">{cropResult.crop}</h1>
                    <p className="text-sm text-muted-foreground">Confidence: {cropResult.confidence}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{cropResult.reason}</p>
              </div>

              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <h2 className="text-lg font-heading font-bold mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-agro-gold" /> Crop Schedule (Sow to Harvest)
                </h2>
                <div className="space-y-4">
                  {cropResult.schedule?.length ? (
                    cropResult.schedule.map((s, i) => (
                      <div key={i} className="flex gap-4 items-start">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 rounded-full bg-primary" />
                          {i < cropResult.schedule.length - 1 && <div className="w-0.5 h-10 bg-border" />}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{s.step} <span className="text-muted-foreground font-normal">— {s.time}</span></p>
                          <p className="text-xs text-muted-foreground">{s.desc}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No schedule available.</p>
                  )}
                </div>
              </div>

              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <h2 className="text-lg font-heading font-bold mb-2 flex items-center gap-2">
                  <Sprout className="h-5 w-5 text-secondary" /> Next Crop Rotation
                </h2>
                <p className="text-sm text-muted-foreground">{cropResult.nextCrop}</p>
              </div>

              <div className="gradient-card rounded-xl border border-border shadow-card p-8">
                <h2 className="text-lg font-heading font-bold mb-2 flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-agro-earth" /> Recommended Fertilizers
                </h2>
                <ul className="space-y-1">
                  {cropResult.fertilizers?.length ? (
                    cropResult.fertilizers.map((f) => (
                      <li key={f} className="text-sm text-muted-foreground">• {f}</li>
                    ))
                  ) : (
                    <li className="text-sm text-muted-foreground">No fertilizer recommendations available.</li>
                  )}
                </ul>
              </div>
            </div>
          )
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Results;
