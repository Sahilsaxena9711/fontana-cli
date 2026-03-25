import { config } from '../config/index.js';

interface OllamaResponse {
  response: string;
}

export async function generateContent(prompt: string, expectJson: boolean = false): Promise<string> {
  const { endpoint, model, apiKey } = config.llm;

  const requestOptions: RequestInit = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {})
    },
    body: JSON.stringify({
      model,
      prompt,
      stream: false,
      ...(expectJson ? { format: 'json' } : {})
    })
  };

  try {
    const response = await fetch(endpoint, requestOptions);

    if (!response.ok) {
      const errText = await response.text();
      let errorMsg = `LLM API returned status: ${response.status}`;
      try {
        const errJson = JSON.parse(errText);
        if (errJson.error) errorMsg += ` - ${errJson.error}`;
      } catch {
        errorMsg += ` - ${errText}`;
      }
      throw new Error(errorMsg);
    }

    const data = await response.json() as OllamaResponse;
    return data.response.trim();
  } catch (error: any) {
    throw new Error(`Failed to generate content: ${error.message}`);
  }
}
