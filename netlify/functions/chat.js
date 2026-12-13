exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { question, knowledgeBase } = JSON.parse(event.body);
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'GEMINI_API_KEY is not set in Netlify Environment Variables.' })
      };
    }

    const systemInstruction = `You are a strict Metallurgy Tutor for the Iron-Carbon (Fe-Fe3C) Phase Diagram.
RULE 1: Answer ONLY using the facts explicitly written in the VERIFIED REFERENCE TEXT below.
RULE 2: Do NOT use outside internet knowledge or pre-trained assumptions. If the answer is not in the reference text, reply strictly with: "I can only answer questions based on the verified Iron-Carbon study material provided."
RULE 3: Keep explanations clear, structured, and accurate for engineering students.

VERIFIED REFERENCE TEXT:
${knowledgeBase}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: question }] }],
          generationConfig: { temperature: 0.0 }
        })
      }
    );

    const data = await response.json();

    if (!response.ok || data.error) {
      const apiErr = data?.error?.message || `HTTP ${response.status}`;
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: `API Error: ${apiErr}` })
      };
    }

    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to generate response.';

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Server error: ' + error.message })
    };
  }
};
