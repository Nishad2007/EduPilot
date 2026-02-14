// Gemini AI Prompts for EduPilot Features

export const ASSESSMENT_GENERATION_PROMPT = (topic: string, difficulty: string, questionCount: number) => `
You are an expert educational assessment designer. Generate a comprehensive assessment for the following:

Topic: ${topic}
Difficulty Level: ${difficulty}
Number of Questions: ${questionCount}

Create a balanced assessment with:
- Multiple choice questions (40%)
- Short answer questions (30%)
- Analytical questions (30%)

For each question, provide:
1. The question text
2. For MCQ: 4 options with the correct answer marked
3. For other types: clear evaluation criteria
4. Learning objective being tested
5. Bloom's taxonomy level

Format the output as a structured JSON object.
`;

export const LEARNING_GAP_ANALYSIS_PROMPT = (studentData: any) => `
You are an educational data analyst. Analyze the following student performance data to identify learning gaps:

Student Performance Data:
${JSON.stringify(studentData, null, 2)}

Provide:
1. Identified knowledge gaps (specific concepts/topics)
2. Root causes (misconceptions, prerequisites missing, etc.)
3. Severity level (critical, moderate, minor)
4. Recommended interventions
5. Timeline for addressing each gap

Format as JSON with actionable insights.
`;

export const ENGAGEMENT_ANALYSIS_PROMPT = (engagementData: any) => `
You are an educational engagement specialist. Analyze the following classroom engagement data:

Engagement Metrics:
${JSON.stringify(engagementData, null, 2)}

Analyze and provide:
1. Overall engagement level and trends
2. Students at risk of disengagement
3. Most and least engaging activities
4. Recommended strategies to boost engagement
5. Personalized interventions for low-engagement students

Format as structured JSON.
`;

export const TEACHING_RECOMMENDATIONS_PROMPT = (classData: any) => `
You are a pedagogical expert. Based on the following class performance and engagement data, provide teaching recommendations:

Class Data:
${JSON.stringify(classData, null, 2)}

Provide:
1. Teaching strategies tailored to this class
2. Differentiation approaches for diverse learners
3. Technology integration suggestions
4. Assessment modifications
5. Classroom management tips
6. Professional development areas for the teacher

Format as actionable recommendations in JSON.
`;

export const PERSONALIZED_FEEDBACK_PROMPT = (studentName: string, performance: any) => `
You are a supportive teacher providing personalized feedback. Generate constructive feedback for:

Student: ${studentName}
Performance Data:
${JSON.stringify(performance, null, 2)}

Create feedback that:
1. Acknowledges strengths and improvements
2. Identifies specific areas for growth
3. Provides concrete next steps
4. Maintains a positive, encouraging tone
5. Sets achievable short-term goals

Format as a personalized message.
`;
