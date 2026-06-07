import os
import requests
import json

api_key = os.environ.get("OPENROUTER_API_KEY")
if not api_key:
    raise RuntimeError("OPENROUTER_API_KEY environment variable is required")

headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json",
}

response1 = requests.post(
    url="https://openrouter.ai/api/v1/chat/completions",
    headers=headers,
    data=json.dumps({
        "model": "moonshotai/kimi-k2.6",
        "max_tokens": 2000,  # Add this line
        "messages": [
            {
                "role": "user",
                "content": "How many r's are in the word 'strawberry'?"
            }
        ],
        "reasoning": {"enabled": True}
    })
)

if not response1.ok:
    print("First request failed:", response1.status_code)
    print(response1.text)
    response1.raise_for_status()

response1_json = response1.json()
if "choices" not in response1_json or not response1_json["choices"]:
    print("Unexpected first response:", json.dumps(response1_json, indent=2))
    raise RuntimeError("API response did not contain choices")

assistant_message = response1_json["choices"][0]["message"]

messages = [
    {"role": "user", "content": "How many r's are in the word 'strawberry'?"},
    {
        "role": "assistant",
        "content": assistant_message.get('content'),
        "reasoning_details": assistant_message.get('reasoning_details')
    },
    {"role": "user", "content": "Are you sure? Think carefully."}
]

response2 = requests.post(
    url="https://openrouter.ai/api/v1/chat/completions",
    headers=headers,
    data=json.dumps({
        "model": "moonshotai/kimi-k2.6",
        "max_tokens": 2000,
        "messages": messages,
        "reasoning": {"enabled": True}
    })
)

if not response2.ok:
    print("Second request failed:", response2.status_code)
    print(response2.text)
    response2.raise_for_status()

response2_json = response2.json()
print(json.dumps(response2_json, indent=2))
