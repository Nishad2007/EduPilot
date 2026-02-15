'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card } from '@/components/ui/Card'

interface MLPerformanceTrendChartProps {
  data: Array<{
    date: string
    actual_score?: number
    predicted_score: number
    confidence: number
  }>
  title?: string
}

export function MLPerformanceTrendChart({ 
  data, 
  title = 'Performance Trend (Actual vs Predicted)' 
}: MLPerformanceTrendChartProps) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12 }}
          />
          <YAxis 
            domain={[0, 100]}
            tick={{ fontSize: 12 }}
          />
          <Tooltip />
          <Legend />
          {data.some(d => d.actual_score !== undefined) && (
            <Line 
              type="monotone" 
              dataKey="actual_score" 
              stroke="#3b82f6" 
              strokeWidth={2}
              name="Actual Score"
              dot={{ r: 4 }}
            />
          )}
          <Line 
            type="monotone" 
            dataKey="predicted_score" 
            stroke="#10b981" 
            strokeWidth={2}
            strokeDasharray="5 5"
            name="ML Predicted Score"
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
