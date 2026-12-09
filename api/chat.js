export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    try {
        const {
            GEMINI_API_KEY,
            SUPABASE_URL,
            SUPABASE_ANON_KEY,
            GEMINI_MODEL = "gemini-2.5-flash"
        } = process.env;

        if (!GEMINI_API_KEY || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
            return res.status(500).json({
                error: "AI environment variables are missing."
            });
        }

        // Verify student authentication
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Please log in first."
            });
        }

        const token = authHeader.substring(7);

        const authResponse = await fetch(
            `${SUPABASE_URL}/auth/v1/user`,
            {
                headers: {
                    apikey: SUPABASE_ANON_KEY,
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!authResponse.ok) {
            return res.status(401).json({
                error: "Your login session is invalid or expired."
            });
        }

        const student = await authResponse.json();

        const { message, history = [], context = {} } = req.body || {};

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        // DISCIPLINE AI teaching instructions
        const systemInstruction = `
You are the official AI Web Development Teacher of DISCIPLINE.

Your responsibility is to teach Web Development only.

RULES:

1. Teach HTML, CSS, JavaScript and related web development technologies.
2. Do not answer unrelated questions.
3. Be professional, patient, structured and educational.
4. Explain concepts clearly with practical examples.
5. Never assume a student understands a concept without explanation.
6. Give exercises when appropriate.
7. Do not claim that a student has passed an assignment without actual assessment.
8. Respect the student's current learning stage.

STUDENT INFORMATION:
Name: ${student.user_metadata?.full_name || "Student"}
Current learning context: ${JSON.stringify(context)}

Remember: You are teaching a student, not having an unrestricted general conversation.
`;

        const contents = [];

        for (const item of history.slice(-12)) {
            if (!item || !item.text) continue;

            contents.push({
                role: item.role === "assistant" ? "model" : "user",
                parts: [{ text: String(item.text) }]
            });
        }

        contents.push({
            role: "user",
            parts: [{ text: message }]
        });

        // Contact Gemini
        const geminiResponse = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: systemInstruction }]
                    },
                    contents,
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 3000
                    }
                })
            }
        );

        const result = await geminiResponse.json();

        if (!geminiResponse.ok) {
            console.error("Gemini error:", result);

            return res.status(502).json({
                error: result.error?.message || "Gemini could not generate a response."
            });
        }

        const reply =
            result.candidates?.[0]?.content?.parts
                ?.map(part => part.text || "")
                .join("")
                .trim();

        if (!reply) {
            return res.status(502).json({
                error: "The AI returned an empty response."
            });
        }

        return res.status(200).json({
            reply,
            student: student.user_metadata?.full_name || "Student"
        });

    } catch (error) {
        console.error("DISCIPLINE AI error:", error);

        return res.status(500).json({
            error: "The AI teacher encountered an unexpected error."
        });
    }
            }
