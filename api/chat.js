export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { question, knowledgeBase } = req.body;
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!apiKey) {
      return res.status(200).json({ answer: 'GEMINI_API_KEY is not set in Vercel Environment Variables.' });
    }

    const systemInstruction = [
      'You are a strict Metallurgy Tutor for the Iron-Carbon (Fe-Fe3C) Phase Diagram.',
      'RULE 1: Answer ONLY using the facts explicitly written in the VERIFIED REFERENCE TEXT below.',
      'RULE 2: Do NOT use outside internet knowledge or pre-trained assumptions. If the answer is not in the reference text, reply strictly with: "I can only answer questions based on the verified Iron-Carbon study material provided." (Do NOT include <svg> or <scene3d> when refusing).',
      'RULE 3: Keep text explanations clear, structured, and accurate for engineering students.',
      'RULE 4: At the end of EVERY valid answer, include BOTH:',
      '  (A) ONE compact 2D inline <svg viewBox="0 0 460 180" width="100%" style="max-width:460px; background:#0f172a; border:1px solid #334155; border-radius:8px;">...</svg> schematic (under 14 elements: clear phase boxes, reaction arrows, or tie-line lever fulcrum with exact °C and wt% C labels; light text #f8fafc/#cbd5e1 and bright strokes #38bdf8/#f97316/#22c55e). Never wrap in markdown code fences.',
      '  (B) ONE valid JSON object wrapped strictly inside <scene3d>...</scene3d> tags to build the 3D graph on the left panel:',
      '{',
      '  "title": "Short Graph Title",',
      '  "subtitle": "Key values & formula summary",',
      '  "xAxis": "Horizontal Axis Label (e.g. Carbon wt% or Reaction Stage)",',
      '  "yAxis": "Vertical Axis Label (e.g. Temperature °C or Phase %)",',
      '  "items": [',
      '    {',
      '      "label": "Short Label (e.g. Peritectic)",',
      '      "value": "Exact Value (e.g. 1495°C | 0.53% C)",',
      '      "detail": "Explanation shown when clicked",',
      '      "color": "#ef4444",',
      '      "x": -2.5,',
      '      "w": 2.2, "h": 5.0, "d": 2.2',
      '    }',
      '  ]',
      '}',
      'Guidelines for <scene3d>: Include 2 to 5 items. Space x evenly between -5 and 5 (e.g., -3, 0, 3). Set height h (1.0 to 6.5) strictly proportional to the real numerical values (temperatures, phase %, or carbon %). Output valid JSON only inside <scene3d>.',
      '',
      'VERIFIED REFERENCE TEXT:',
      knowledgeBase
    ].join('\n');

    const models = [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
      'gemini-3.5-flash-lite'
    ];

    let lastError = 'No text returned from model.';

    for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: 'user', parts: [{ text: question }] }],
            generationConfig: {
              temperature: 0.0,
              maxOutputTokens: 1600
            }
          })
        }
      );

      const data = await response.json();

      if (response.ok && !data.error) {
        const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (answer) {
          return res.status(200).json({ answer });
        }
      }

      lastError = data?.error?.message || `HTTP ${response.status}`;
      // Retry next fallback model only on overload/rate-limit/not-found errors
      if (![429, 500, 503, 404].includes(response.status)) {
        break;
      }
    }

    return res.status(200).json({ answer: `API Error: ${lastError}` });
  } catch (error) {
    return res.status(200).json({ answer: 'Function Error: ' + error.message });
  }
}
