package com.gandhasiri.project

import com.google.ai.client.generativeai.GenerativeModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

// AI SERVICE FOR ANDROID INTEGRATION
class GeminiService(apiKey: String) {
    
    private val generativeModel = GenerativeModel(
        modelName = "gemini-1.5-flash",
        apiKey = apiKey
    )

    suspend fun getFarmingAdvice(userPrompt: String): String = withContext(Dispatchers.IO) {
        try {
            val response = generativeModel.generateContent(
                "You are Gandha-Siri AI. Provide expert sandalwood farming advice for: $userPrompt"
            )
            response.text ?: "No response from AI."
        } catch (e: Exception) {
            "Error: ${e.localizedMessage}"
        }
    }

    suspend fun getHarvestPrediction(age: Int, girth: Double): String = withContext(Dispatchers.IO) {
        val prompt = "Predict harvest maturity for a sandalwood tree: Age $age years, Girth $girth cm."
        getFarmingAdvice(prompt)
    }
}
