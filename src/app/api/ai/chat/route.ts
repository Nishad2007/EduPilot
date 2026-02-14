import { NextRequest, NextResponse } from 'next/server';
import { generateContent } from '@/lib/gemini/client';

export async function POST(request: NextRequest) {
  try {
    const { message, history, classMetrics, currentMode } = await request.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    // Build context from chat history and class data
    let context = 'You are an AI Teaching Assistant helping educators with classroom management, lesson planning, student engagement, and educational strategies. ';
    
    // Add class metrics context if available
    if (classMetrics) {
      context += `\n\nCurrent Class Data:
- Teaching Mode: ${currentMode || 'Not specified'}
- Average Engagement: ${classMetrics.averageEngagement}%
- Average Performance: ${classMetrics.averagePerformance}%
- Attendance Rate: ${classMetrics.attendanceRate}%
- Participation Rate: ${classMetrics.participationRate}%
- Total Students: ${classMetrics.totalStudents}
- Struggling Students: ${classMetrics.strugglingStudents}
- Advanced Students: ${classMetrics.advancedStudents}

IMPORTANT: Reference these specific metrics when answering questions. For example, if asked about engagement, mention "Your current engagement is at ${classMetrics.averageEngagement}%, which suggests..." Always provide data-driven, personalized advice.`;
    }
    
    if (history && history.length > 0) {
      context += '\n\nPrevious conversation:\n';
      history.forEach((msg: any) => {
        context += `${msg.role === 'user' ? 'Teacher' : 'Assistant'}: ${msg.content}\n`;
      });
    }

    // Create the full prompt
    const fullPrompt = `${context}\n\nTeacher: ${message}\n\nAssistant:`;

    // Get response from Gemini
    let responseText;
    
    try {
      const response = await generateContent(fullPrompt);
      responseText = typeof response === 'string' ? response : response.text;
    } catch (error: any) {
      // If API quota exceeded or any error, provide helpful demo response
      console.log('Gemini API unavailable, using demo mode');
      responseText = getDemoResponse(message, classMetrics, currentMode);
    }

    return NextResponse.json({
      success: true,
      response: responseText,
    });

  } catch (error: any) {
    console.error('Chat API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process chat',
        message: error.message || 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}

// Demo response generator for when API is unavailable
function getDemoResponse(message: string, classMetrics?: any, currentMode?: string): string {
  const lowerMessage = message.toLowerCase();
  
  // Create personalized context string
  const metricsContext = classMetrics ? `

📊 **Based on Your Current Class Data:**
- Engagement: ${classMetrics.averageEngagement}%
- Performance: ${classMetrics.averagePerformance}%
- Attendance: ${classMetrics.attendanceRate}%
- Participation: ${classMetrics.participationRate}%
- Total Students: ${classMetrics.totalStudents}
- Struggling Students: ${classMetrics.strugglingStudents}
- Advanced Students: ${classMetrics.advancedStudents}
${currentMode ? `- Current Teaching Mode: ${currentMode}` : ''}
` : '';
  
  if (lowerMessage.includes('engagement') || lowerMessage.includes('participate')) {
    const engagementLevel = classMetrics?.averageEngagement || 75;
    const participationLevel = classMetrics?.participationRate || 72;
    
    let specificAdvice = '';
    if (engagementLevel < 70) {
      specificAdvice = `\n\n⚠️ **Your engagement is currently at ${engagementLevel}%, which is below optimal levels.** Focus on:\n- Starting each class with an attention-grabbing hook\n- Incorporating more hands-on activities\n- Checking in frequently with students\n- Using technology and multimedia`;
    } else if (engagementLevel >= 70 && engagementLevel < 85) {
      specificAdvice = `\n\n✅ **Your engagement is at ${engagementLevel}%, which is good! To reach excellent levels (85%+):**\n- Add more student-led discussions\n- Implement peer teaching opportunities\n- Try gamification elements`;
    } else {
      specificAdvice = `\n\n🎉 **Excellent! Your engagement is at ${engagementLevel}%. To maintain this:**\n- Keep variety in your lessons\n- Continue what's working\n- Share best practices with colleagues`;
    }
    
    return `Great question about student engagement!${metricsContext}${specificAdvice}

🎯 **Additional Strategies:**

🎯 **Interactive Activities:**
- Use think-pair-share exercises
- Incorporate hands-on learning activities
- Create student-led discussions
- Use technology and multimedia

📊 **Gamification:**
- Implement point systems or badges
- Create friendly competitions
- Use educational games and quizzes

💡 **Variety in Teaching:**
- Mix lecture with activities
- Use different media (videos, podcasts)
- Incorporate movement and breaks
- Connect lessons to real-world examples

Would you like more specific strategies for any of these areas?`;
  }
  
  if (lowerMessage.includes('classroom management') || lowerMessage.includes('behavior')) {
    return `Excellent question about classroom management! Here are proven strategies:

✅ **Establish Clear Expectations:**
- Set clear rules from day one
- Be consistent with consequences
- Explain the "why" behind rules
- Post expectations visibly

🤝 **Build Relationships:**
- Learn students' names quickly
- Show genuine interest in their lives
- Use positive reinforcement
- Address issues privately when possible

⏰ **Structure & Routines:**
- Have consistent daily procedures
- Use timers for transitions
- Plan engaging lessons to prevent boredom
- Keep students actively involved

Would you like specific techniques for handling disruptions?`;
  }
  
  if (lowerMessage.includes('lesson plan') || lowerMessage.includes('curriculum')) {
    return `Let me help you with lesson planning! Here's an effective framework:

📝 **Lesson Planning Steps:**

1. **Clear Objectives:** What should students know/do by the end?
2. **Engaging Hook:** Start with something that grabs attention
3. **Direct Instruction:** Present new information clearly
4. **Guided Practice:** Work through examples together
5. **Independent Practice:** Students try on their own
6. **Assessment:** Check for understanding
7. **Closure:** Summarize key points

🎯 **Tips for Success:**
- Include multiple learning modalities
- Plan for different ability levels
- Build in checkpoints
- Prepare backup activities
- Allow flexibility

Need help planning a specific lesson?`;
  }
  
  if (lowerMessage.includes('differentiat') || lowerMessage.includes('diverse learners')) {
    return `Differentiation is key to reaching all students! Here's how:

🎨 **Differentiation Strategies:**

**By Content:**
- Provide materials at multiple reading levels
- Offer choice in topics within a theme
- Use tiered assignments

**By Process:**
- Vary grouping (individual, pairs, small groups)
- Provide graphic organizers
- Offer multiple pathways to learning

**By Product:**
- Let students choose how to demonstrate learning
- Options: presentation, essay, video, poster, etc.
- Rubrics with multiple criteria

**By Environment:**
- Flexible seating options
- Quiet zones and collaborative areas
- Technology integration

Which aspect would you like to explore further?`;
  }
  
  if (lowerMessage.includes('assessment') || lowerMessage.includes('test') || lowerMessage.includes('quiz')) {
    return `Assessment is crucial for measuring progress! Here's a comprehensive approach:

📊 **Types of Assessment:**

**Formative (Ongoing):**
- Exit tickets
- Quick quizzes
- Class discussions
- Observation notes
- Student self-assessment

**Summative (End of Unit):**
- Tests and exams
- Projects
- Presentations
- Portfolios

**Best Practices:**
✅ Align with learning objectives
✅ Use variety of formats
✅ Provide timely feedback
✅ Allow for retakes/revisions
✅ Include student reflection

**Alternative Assessments:**
- Performance tasks
- Peer assessment
- Digital portfolios
- Demonstrations

Would you like help creating a specific assessment?`;
  }
  
  // Default response
  return `Thank you for your question! As an AI Teaching Assistant, I'm here to help with:

🎓 **Teaching Strategies:**
- Lesson planning
- Differentiation techniques
- Active learning methods

📚 **Classroom Management:**
- Behavior strategies
- Establishing routines
- Building positive culture

📊 **Student Engagement:**
- Interactive activities
- Technology integration
- Motivation techniques

📝 **Assessment:**
- Formative and summative methods
- Rubric creation
- Feedback strategies

**Note:** I'm currently running in demo mode. For more personalized responses, please ensure your Gemini API key is active and has available quota.

Feel free to ask me specific questions about any of these topics!`;
}
