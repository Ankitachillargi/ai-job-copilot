import OpenAI from "openai";
import { pool } from "../db/db";
import { env } from "../config/env";

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY
});



export const analyzeResumeService = async (
  resumeId: number,
  jobId: number
) => {
  // 1️⃣ Check if analysis already exists (CACHE)
  const [existing]: any = await pool.execute(
    "SELECT * FROM ai_analyses WHERE resume_id = ? AND job_id = ?",
    [resumeId, jobId]
  );

  if (existing.length > 0) {
    const row = existing[0];

    return {
      resume_id: row.resume_id,
      job_id: row.job_id,
      match_score: row.match_score,
      missing_skills: JSON.parse(row.missing_skills),
      recommendations: JSON.parse(row.recommendations),
    };
  }

  // 2️⃣ Fetch resume text
  const [resumeRows]: any = await pool.execute(
    "SELECT parsed_text FROM resumes WHERE id = ?",
    [resumeId]
  );

  const resumeText = resumeRows[0]?.parsed_text;

  // 3️⃣ Fetch job description
  const [jobRows]: any = await pool.execute(
    "SELECT description FROM jobs WHERE id = ?",
    [jobId]
  );

  const jobDescription = jobRows[0]?.description;

  if (!resumeText || !jobDescription) {
    throw new Error("Resume or Job not found");
  }

  // 4️⃣ Limit text length (TOKEN CONTROL)
  const MAX_RESUME_LENGTH = 4000;
  const MAX_JD_LENGTH = 2000;

  const trimmedResume = resumeText.slice(0, MAX_RESUME_LENGTH);
  const trimmedJD = jobDescription.slice(0, MAX_JD_LENGTH);

  // 5️⃣ Strong Prompt
  const prompt = `
You are an AI assistant that analyzes resumes against job descriptions.

Strictly return valid JSON only. No explanations, no text outside JSON.

Format:
{
  "match_score": number (0-100),
  "missing_skills": string[],
  "recommendations": string[]
}

Resume:
${trimmedResume}

Job Description:
${trimmedJD}
`;

  // 6️⃣ Call OpenAI
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
  });

  const aiText = response.choices[0]?.message?.content;

  if (!aiText) {
    throw new Error("Empty AI response");
  }

  // 7️⃣ Safe JSON parsing
  let aiResult;

  try {
    aiResult = JSON.parse(aiText);
  } catch (error) {
    console.error("AI parsing failed:", aiText);
    throw new Error("AI response parsing failed");
  }

  // 8️⃣ Validate AI output
  if (
    typeof aiResult.match_score !== "number" ||
    !Array.isArray(aiResult.missing_skills) ||
    !Array.isArray(aiResult.recommendations)
  ) {
    throw new Error("Invalid AI response structure");
  }

  await pool.execute(
    `INSERT INTO ai_analyses
     (resume_id, job_id, match_score, missing_skills, recommendations)
     VALUES (?, ?, ?, ?, ?)`,
    [
      resumeId,
      jobId,
      aiResult.match_score,
      JSON.stringify(aiResult.missing_skills),
      JSON.stringify(aiResult.recommendations),
    ]
  );

  // 🔟 Return structured result
  return {
    resume_id: resumeId,
    job_id: jobId,
    match_score: aiResult.match_score,
    missing_skills: aiResult.missing_skills,
    recommendations: aiResult.recommendations,
  };
};