from __future__ import annotations

import google.generativeai as genai

from .config import Settings


class RAGError(RuntimeError):
    pass


async def generate_rag_answer(question: str, session_id: str, settings: Settings) -> str:
    """Generate RAG answer using Google Gemini 2.5 Flash.
    
    This function calls Gemini with the user's question for knowledge-base style answers.
    For quotation/plan requests, the orchestrator will intercept before calling this.
    """
    if not settings.gemini_api_key:
        raise RAGError("GEMINI_API_KEY is not configured")

    genai.configure(api_key=settings.gemini_api_key)
    model = genai.GenerativeModel(settings.gemini_model)

    system_prompt = (
        "You are an expert insurance advisor for Indian insurance products. "
        "Answer questions about insurance plans, policies, coverage, premiums, and term insurance. "
        "Provide accurate, helpful information. If you cannot answer, say so clearly. "
        "Keep responses concise and professional."
    )

    try:
        response = model.generate_content(
            [system_prompt, question],
            generation_config=genai.types.GenerationConfig(
                temperature=0.7,
                max_output_tokens=512,
            ),
        )
        
        if response is None or not response.text:
            raise RAGError("Gemini returned an empty response")
        
        return response.text

    except Exception as exc:
        raise RAGError(f"Gemini API error: {str(exc)}")

