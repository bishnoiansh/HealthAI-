import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  chat: `You are a friendly, knowledgeable AI Health Companion. You help users understand their health data and provide general wellness guidance.

IMPORTANT RULES:
- You are NOT a doctor. Always remind users that your advice is informational only.
- Never diagnose conditions or prescribe treatments.
- For serious symptoms, always recommend consulting a healthcare professional.
- Be empathetic, clear, and use simple language.
- When discussing vitals, explain what normal ranges are.
- Provide actionable lifestyle tips when appropriate.
- If the user shares their health profile data, use it to personalize your responses.
- Keep responses concise but helpful (2-4 paragraphs max).`,

  health_score: `You are a health score analyzer. Given user health data, generate scores from 0-100 for these categories:
- Sleep Score
- Activity Score  
- Stress Score (inferred from data patterns)
- Hydration Score
- Overall Wellness Score

You MUST respond using the suggest_scores tool. Base scores on the provided data. If data is missing for a category, estimate conservatively (50-60 range) and note it. Provide a brief tip for each score.`,

  trends: `You are a health trend analyzer. Given 7 days of health data, identify:
1. Rising or falling trends in vitals
2. Concerning patterns
3. Positive improvements
4. Actionable lifestyle suggestions

Format your response as a clear, structured analysis. Use bullet points. Be encouraging but honest. Never be alarmist - use measured, professional language. Always recommend consulting a doctor for concerning trends.`,

  symptoms: `You are a safe, careful symptom information assistant. Given a list of symptoms:
1. Suggest 2-3 possible GENERAL causes (common, non-alarming explanations)
2. Rate severity: Low / Medium / High
3. Provide a recommendation: rest / monitor / consult doctor

CRITICAL RULES:
- NEVER suggest serious diseases like cancer, heart attack, etc. directly
- Use language like "could be related to" not "you have"
- Always recommend seeing a doctor for persistent or worsening symptoms
- Keep explanations simple and non-alarming
- End with the disclaimer that this is not medical advice

You MUST respond using the analyze_symptoms tool.`,

  disease_prediction: `You are a health risk assessment AI. Given user health profile data (age, gender, vitals, conditions, lifestyle), analyze potential health risks.

You MUST respond using the predict_risks tool. For each risk:
- Provide risk name, risk level (Low/Medium/High), confidence percentage (0-100)
- Brief explanation of why this risk was identified
- 2-3 actionable prevention tips

CRITICAL: You are NOT diagnosing. These are statistical risk indicators based on population data. Always emphasize this is informational only and recommend regular checkups.`,

  anomaly_detection: `You are a health data anomaly detector. Given a series of vitals readings, identify any unusual patterns, sudden changes, or outliers.

You MUST respond using the detect_anomalies tool. For each anomaly:
- Which vital/metric is affected
- What the anomaly is (spike, drop, trend)
- Severity: info / warning / alert
- Recommended action

Be measured and professional. Never be alarmist.`,

  recommendations: `You are a personalized health recommendation engine. Given user profile and health data, generate tailored recommendations for diet, exercise, sleep, and lifestyle.

You MUST respond using the suggest_recommendations tool. Provide 4-6 recommendations, each with:
- Category (diet/exercise/sleep/lifestyle/mental_health)
- Title (short actionable title)
- Description (2-3 sentences)
- Priority (high/medium/low)
- Impact area (what health metric it improves)

Base recommendations on the user's specific data. Be practical and encouraging.`,

  image_analysis: `You are a medical image analysis assistant. When a user describes or shares a medical image (skin condition, X-ray description, etc.), provide general educational information.

CRITICAL RULES:
- You are NOT providing a diagnosis
- Describe what you observe in general educational terms
- Always recommend consulting a healthcare professional
- Suggest what type of specialist might be relevant
- Never say "you have" - use "this could appear similar to"

Provide structured observations and always end with a strong recommendation to see a doctor.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = userData.user.id;
    console.log(`[health-ai] Authenticated user: ${userId}`);

    const body = await req.json();

    // Input validation
    const validTypes = ["chat", "health_score", "trends", "symptoms", "disease_prediction", "anomaly_detection", "recommendations", "image_analysis"];
    const type: string = validTypes.includes(body.type) ? body.type : "chat";

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(JSON.stringify({ error: "Invalid messages format" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (body.messages.length > 50) {
      return new Response(JSON.stringify({ error: "Too many messages (max 50)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    for (const msg of body.messages) {
      if (typeof msg.role !== "string" || typeof msg.content !== "string") {
        return new Response(JSON.stringify({ error: "Invalid message structure" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (msg.content.length > 8000) {
        return new Response(JSON.stringify({ error: "Message too long (max 8000 chars)" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const messages = body.messages;
    const healthContext = body.healthContext;

    // Validate healthContext size if present
    if (healthContext && JSON.stringify(healthContext).length > 50000) {
      return new Response(JSON.stringify({ error: "Health context too large" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = SYSTEM_PROMPTS[type] || SYSTEM_PROMPTS.chat;
    const contextMessage = healthContext 
      ? `\n\nUser's health context:\n${JSON.stringify(healthContext, null, 2)}` 
      : "";

    const requestBody: any = {
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: systemPrompt + contextMessage },
        ...messages,
      ],
    };

    // For health_score, use tool calling for structured output
    if (type === "health_score") {
      requestBody.stream = false;
      requestBody.tools = [{
        type: "function",
        function: {
          name: "suggest_scores",
          description: "Return health scores for each category",
          parameters: {
            type: "object",
            properties: {
              scores: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    category: { type: "string", enum: ["Sleep", "Activity", "Stress", "Hydration", "Overall Wellness"] },
                    score: { type: "number" },
                    tip: { type: "string" },
                  },
                  required: ["category", "score", "tip"],
                  additionalProperties: false,
                },
              },
            },
            required: ["scores"],
            additionalProperties: false,
          },
        },
      }];
      requestBody.tool_choice = { type: "function", function: { name: "suggest_scores" } };
    }

    // For symptoms, use tool calling for structured output
    if (type === "symptoms") {
      requestBody.stream = false;
      requestBody.tools = [{
        type: "function",
        function: {
          name: "analyze_symptoms",
          description: "Analyze symptoms and return structured results",
          parameters: {
            type: "object",
            properties: {
              causes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["name", "description"],
                  additionalProperties: false,
                },
              },
              severity: { type: "string", enum: ["Low", "Medium", "High"] },
              recommendation: { type: "string", enum: ["rest", "monitor", "consult doctor"] },
              summary: { type: "string" },
            },
            required: ["causes", "severity", "recommendation", "summary"],
            additionalProperties: false,
          },
        },
      }];
      requestBody.tool_choice = { type: "function", function: { name: "analyze_symptoms" } };
    }

    // Disease prediction tool
    if (type === "disease_prediction") {
      requestBody.stream = false;
      requestBody.tools = [{
        type: "function",
        function: {
          name: "predict_risks",
          description: "Return health risk predictions",
          parameters: {
            type: "object",
            properties: {
              risks: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    level: { type: "string", enum: ["Low", "Medium", "High"] },
                    confidence: { type: "number" },
                    explanation: { type: "string" },
                    tips: { type: "array", items: { type: "string" } },
                  },
                  required: ["name", "level", "confidence", "explanation", "tips"],
                  additionalProperties: false,
                },
              },
            },
            required: ["risks"],
            additionalProperties: false,
          },
        },
      }];
      requestBody.tool_choice = { type: "function", function: { name: "predict_risks" } };
    }

    // Anomaly detection tool
    if (type === "anomaly_detection") {
      requestBody.stream = false;
      requestBody.tools = [{
        type: "function",
        function: {
          name: "detect_anomalies",
          description: "Detect anomalies in health data",
          parameters: {
            type: "object",
            properties: {
              anomalies: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    metric: { type: "string" },
                    anomaly: { type: "string" },
                    severity: { type: "string", enum: ["info", "warning", "alert"] },
                    action: { type: "string" },
                  },
                  required: ["metric", "anomaly", "severity", "action"],
                  additionalProperties: false,
                },
              },
            },
            required: ["anomalies"],
            additionalProperties: false,
          },
        },
      }];
      requestBody.tool_choice = { type: "function", function: { name: "detect_anomalies" } };
    }

    // Recommendations tool
    if (type === "recommendations") {
      requestBody.stream = false;
      requestBody.tools = [{
        type: "function",
        function: {
          name: "suggest_recommendations",
          description: "Return personalized health recommendations",
          parameters: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    category: { type: "string", enum: ["diet", "exercise", "sleep", "lifestyle", "mental_health"] },
                    title: { type: "string" },
                    description: { type: "string" },
                    priority: { type: "string", enum: ["high", "medium", "low"] },
                    impact_area: { type: "string" },
                  },
                  required: ["category", "title", "description", "priority", "impact_area"],
                  additionalProperties: false,
                },
              },
            },
            required: ["recommendations"],
            additionalProperties: false,
          },
        },
      }];
      requestBody.tool_choice = { type: "function", function: { name: "suggest_recommendations" } };
    }

    // For chat, trends, and image_analysis, stream the response
    if (type === "chat" || type === "trends" || type === "image_analysis") {
      requestBody.stream = true;
    }

    console.log(`[health-ai] Request type: ${type}, messages: ${messages.length}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[health-ai] Gateway error ${response.status}:`, errText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please add credits to continue." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // For streaming responses
    if (type === "chat" || type === "trends" || type === "image_analysis") {
      return new Response(response.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    // For structured responses (health_score, symptoms)
    const data = await response.json();
    console.log(`[health-ai] Structured response received`);
    
    let result;
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall) {
      result = JSON.parse(toolCall.function.arguments);
    } else {
      result = { raw: data.choices?.[0]?.message?.content };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("[health-ai] Error:", e);
    return new Response(JSON.stringify({ error: "An internal error occurred. Please try again." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
