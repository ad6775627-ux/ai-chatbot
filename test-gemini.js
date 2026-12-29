require("dotenv").config();

async function testGemini() {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: "Explain what an API is in one simple sentence.",
              },
            ],
          },
        ],
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.log("Gemini error:", response.status, data);
    return;
  }

  console.log("AI response:");
  console.log(data.candidates[0].content.parts[0].text);
}

testGemini();