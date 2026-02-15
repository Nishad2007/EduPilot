export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      teachers: {
        Row: {
          id: string
          email: string
          full_name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          created_at?: string
          updated_at?: string
        }
      }
      classes: {
        Row: {
          id: string
          teacher_id: string
          name: string
          subject: string
          grade_level: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          teacher_id: string
          name: string
          subject: string
          grade_level: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          teacher_id?: string
          name?: string
          subject?: string
          grade_level?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      students: {
        Row: {
          id: string
          class_id: string
          first_name: string
          last_name: string
          email: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          first_name: string
          last_name: string
          email?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          class_id?: string
          first_name?: string
          last_name?: string
          email?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      attendance: {
        Row: {
          id: string
          student_id: string
          class_id: string
          date: string
          status: 'present' | 'absent' | 'late' | 'excused'
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          class_id: string
          date: string
          status: 'present' | 'absent' | 'late' | 'excused'
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          class_id?: string
          date?: string
          status?: 'present' | 'absent' | 'late' | 'excused'
          notes?: string | null
          created_at?: string
        }
      }
      assessments: {
        Row: {
          id: string
          class_id: string
          teacher_id: string
          title: string
          description: string | null
          topic: string
          difficulty: 'easy' | 'medium' | 'hard'
          questions: Json
          total_points: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          teacher_id: string
          title: string
          description?: string | null
          topic: string
          difficulty: 'easy' | 'medium' | 'hard'
          questions: Json
          total_points: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          class_id?: string
          teacher_id?: string
          title?: string
          description?: string | null
          topic?: string
          difficulty?: 'easy' | 'medium' | 'hard'
          questions?: Json
          total_points?: number
          created_at?: string
          updated_at?: string
        }
      }
      assessment_results: {
        Row: {
          id: string
          assessment_id: string
          student_id: string
          score: number
          answers: Json
          completed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          assessment_id: string
          student_id: string
          score: number
          answers: Json
          completed_at: string
          created_at?: string
        }
        Update: {
          id?: string
          assessment_id?: string
          student_id?: string
          score?: number
          answers?: Json
          completed_at?: string
          created_at?: string
        }
      }
      learning_gaps: {
        Row: {
          id: string
          student_id: string
          class_id: string
          topic: string
          description: string
          severity: 'low' | 'medium' | 'high'
          detected_at: string
          resolved: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          class_id: string
          topic: string
          description: string
          severity: 'low' | 'medium' | 'high'
          detected_at: string
          resolved?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          class_id?: string
          topic?: string
          description?: string
          severity?: 'low' | 'medium' | 'high'
          detected_at?: string
          resolved?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      engagement_metrics: {
        Row: {
          id: string
          student_id: string
          class_id: string
          date: string
          participation_score: number
          assignment_completion_rate: number
          class_interaction: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          class_id: string
          date: string
          participation_score: number
          assignment_completion_rate: number
          class_interaction: number
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          class_id?: string
          date?: string
          participation_score?: number
          assignment_completion_rate?: number
          class_interaction?: number
          notes?: string | null
          created_at?: string
        }
      }
      recommendations: {
        Row: {
          id: string
          class_id: string
          teacher_id: string
          student_id: string | null
          type: 'pedagogical' | 'intervention' | 'enrichment'
          title: string
          description: string
          priority: 'low' | 'medium' | 'high'
          status: 'pending' | 'in_progress' | 'completed' | 'dismissed'
          generated_by_ai: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          class_id: string
          teacher_id: string
          student_id?: string | null
          type: 'pedagogical' | 'intervention' | 'enrichment'
          title: string
          description: string
          priority: 'low' | 'medium' | 'high'
          status?: 'pending' | 'in_progress' | 'completed' | 'dismissed'
          generated_by_ai?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          class_id?: string
          teacher_id?: string
          student_id?: string | null
          type?: 'pedagogical' | 'intervention' | 'enrichment'
          title?: string
          description?: string
          priority?: 'low' | 'medium' | 'high'
          status?: 'pending' | 'in_progress' | 'completed' | 'dismissed'
          generated_by_ai?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      student_ai_analytics: {
        Row: {
          id: string
          student_id: string
          predicted_score: number | null
          performance_category: 'excellent' | 'good' | 'average' | 'below_average' | 'needs_attention' | null
          risk_level: 'low' | 'medium' | 'high'
          risk_factors: string[] | null
          risk_probabilities: Json | null
          engagement_index: number | null
          trend: 'improving' | 'stable' | 'declining' | null
          learning_pattern: string | null
          weak_topics: string[] | null
          recommendations: Json | null
          confidence_score: number | null
          model_version: string
          metadata: Json | null
          generated_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          predicted_score?: number | null
          performance_category?: 'excellent' | 'good' | 'average' | 'below_average' | 'needs_attention' | null
          risk_level: 'low' | 'medium' | 'high'
          risk_factors?: string[] | null
          risk_probabilities?: Json | null
          engagement_index?: number | null
          trend?: 'improving' | 'stable' | 'declining' | null
          learning_pattern?: string | null
          weak_topics?: string[] | null
          recommendations?: Json | null
          confidence_score?: number | null
          model_version: string
          metadata?: Json | null
          generated_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          predicted_score?: number | null
          performance_category?: 'excellent' | 'good' | 'average' | 'below_average' | 'needs_attention' | null
          risk_level?: 'low' | 'medium' | 'high'
          risk_factors?: string[] | null
          risk_probabilities?: Json | null
          engagement_index?: number | null
          trend?: 'improving' | 'stable' | 'declining' | null
          learning_pattern?: string | null
          weak_topics?: string[] | null
          recommendations?: Json | null
          confidence_score?: number | null
          model_version?: string
          metadata?: Json | null
          generated_at?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
