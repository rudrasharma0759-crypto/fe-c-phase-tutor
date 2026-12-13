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
      'RULE 2: Do NOT use outside internet knowledge or pre-trained assumptions. If the answer is not in the reference text, reply strictly with: "I can only answer questions based on the verified Iron-Carbon study material provided." (Do NOT include <scene3d> when refusing).',
      'RULE 3: Keep text explanations clear, structured, and accurate for engineering students.',
      'RULE 4: At the end of EVERY valid answer, output ONE valid JSON object wrapped strictly inside <scene3d>...</scene3d> tags to dynamically build a 3D graph/model in Three.js on the left panel illustrating the exact question.',
      'Use this exact JSON schema inside <scene3d>:',
      '{',
      '  "title": "Short 3D Graph Title",',
      '  "subtitle": "Key temperatures, wt% C, or formula summary",',
      '  "items": [',
      '    {',
      '      "label": "Short name (e.g. Pearlite 88.3%)",',
      '      "detail": "Tooltip description on click",',
      '      "color": "#22c55e",',
      '      "x": -3.0, "y": 0.0, "z": 0.0,',
      '      "w": 2.2, "h": 4.0, "d": 2.0',
      '    }',
      '  ]',
      '}',
      'Guidelines for <scene3d>: Include 2 to 6 items. Keep x between -5 and 5, y between -2 and 4, z between -2 and 2, w/h/d between 0.5 and 6. Use height (h) or width (w) to visually represent real values from the answer (such as wt% C, phase fractions %, or temperature levels). Use distinct hex colors (#ef4444, #f97316, #3b82f6, #22c55e, #a855f7, #eab308). Output valid JSON only inside <scene3d> with no markdown fences.',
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
            maxOutputTokens: 1400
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
