import { InferenceClient } from "@huggingface/inference";
import { summarizeInference } from "../services";

const inferenceClient = new InferenceClient(process.env.HF_TOKEN);
const llm = process.env.HF_LLM;

// *** USING HUGGINGFACE OPEN SOURCE MODEL ***
export const summarize = async (reviews: string) => {
  const summarizePrompt = summarizeInference();
  const charCompletion = await inferenceClient.chatCompletion({
    model: llm,
    messages: [
      {
        role: "system",
        content: summarizePrompt,
      },
      {
        role: "user",
        content: reviews,
      },
    ],
  });
  return charCompletion.choices[0].message.content || "";
};
