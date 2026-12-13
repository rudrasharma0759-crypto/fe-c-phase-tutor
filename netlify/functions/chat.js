exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { question, knowledgeBase } = JSON.parse(event.body);
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: 'GEMINI_API_KEY is not set in Netlify Environment Variables.' })
      };
    }

    const systemInstruction = [
      'You are a strict Metallurgy Tutor for the Iron-Carbon (Fe-Fe3C) Phase Diagram.',
      'RULE 1: Answer ONLY using the facts explicitly written in the VERIFIED REFERENCE TEXT below.',
      'RULE 2: Do NOT use outside internet knowledge or pre-trained assumptions. If the answer is not in the reference text, reply strictly with: "I can only answer questions based on the verified Iron-Carbon study material provided." (Do NOT include an SVG when refusing).',
      'RULE 3: Keep text explanations concise, structured, and accurate for engineering students.',
      'RULE 4: At the end of EVERY valid answer, output ONE clean, compact inline <svg viewBox="0 0 440 200" width="100%" style="max-width:440px; background:#0f172a; border:1px solid #334155; border-radius:8px;">...</svg> technical diagram (under 15 SVG elements) illustrating the concept asked (e.g., Fe-Fe3C region with temp/C% labels, lever rule balance bar, or microstructure schematic like pearlite lamellae/grain boundaries). Use light text (#f8fafc, #94a3b8) and bright lines (#38bdf8, #f97316, #22c55e, #a855f7). Never wrap <svg> in markdown code fences.',
      '',
      'VERIFIED REFERENCE TEXT:',
      knowledgeBase
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: question }] }],
          generationConfig: {
            temperature: 0.0,
            maxOutputTokens: 1200
          }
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

    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No text returned from model.';

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer })
    };
  } catch (error) {
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer: 'Function Error: ' + error.message })
    };
  }
};
