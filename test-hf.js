require("dotenv").config();

async function testHuggingFace() {
  const response = await fetch(
    "https://router.huggingface.co/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HF_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-ai/DeepSeek-V4.1-Flash",
        messages: [
          {
            role: "user",
            content: "Hello! Explain what an API is in one sentence.",
          },
        ],
      }),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    console.log("Hugging Face error:", response.status, data);
    return;
  }

  console.log("AI response:");
  console.log(data.choices[0].message.content);
}

testHuggingFace();
