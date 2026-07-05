from typing import Dict, Generator, List

from groq import Groq

from ..core.config import settings

_client = Groq(api_key=settings.GROQ_API_KEY)


def build_messages(history: List[Dict], new_message: str) -> List[Dict]:
    """
    Message Context Builder.
    Assembles the rolling window of historical chat context. It injects the core System Prompt
    at the start, fetches the rolling tail of the most recent prior messages based on MAX_HISTORY_MESSAGES,
    and appends the user's new message at the very end.
    """
    messages = [{"role": "system", "content": settings.SYSTEM_PROMPT}]
    recent = history[-settings.MAX_HISTORY_MESSAGES :]
    for msg in recent:
        messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": new_message})
    return messages


def stream_chat(history: List[Dict], new_message: str) -> Generator[str, None, None]:
    """
    Groq Inference Streaming Engine.
    Leverages the Groq API client to invoke models like `llama3-X` natively. 
    Yields chunks of text out in a server-sent-event format as they stream recursively from the AI.
    """
    messages = build_messages(history, new_message)

    stream = _client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=messages,
        temperature=0.7,
        max_tokens=1024,
        stream=True,
    )

    for chunk in stream:
        delta = chunk.choices[0].delta
        if delta and delta.content:
            yield delta.content
