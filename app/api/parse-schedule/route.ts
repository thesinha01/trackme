import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('image') as File | null
    if (!file) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Only allow images
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const base64 = buffer.toString('base64')

    const geminiKey = process.env.GEMINI_API_KEY
    if (!geminiKey) {
      console.error('GEMINI_API_KEY not set')
      return NextResponse.json(
        { error: 'Server misconfigured: Gemini API key missing' },
        { status: 500 }
      )
    }

    const genAI = new GoogleGenerativeAI(geminiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' })

    const prompt = `I am a software engineer preparing for technical interviews. Parse the attached image of a schedule/planner and extract the following information as valid JSON with exactly this structure:

{
  "targets": [
    {
      "id": "string",
      "name": "string",
      "category": "string",
      "priority": "string",
      "targetDate": "string or null",
      "status": "active" | "completed"
    }
  ],
  "javaConcepts": [
    "string"
  ],
  "dsaTopics": [
    "string"
  ],
  "systemDesignTopics": [
    "string"
  ],
  "sparkTopics": [
    "string"
  ],
  "behavioralTopics": [
    "string"
  ]
}`

    console.log('Calling Gemini API...')
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: file.type,
          data: base64,
        },
      },
    ])

    const response = await result.response
    const content = response.text()
    console.log('Gemini response:', content)

    // Try to find JSON in the response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json(
        { error: 'No JSON found in Gemini response' },
        { status: 500 }
      )
    }

    let parsed: any
    try {
      parsed = JSON.parse(jsonMatch[0])
    } catch {
      return NextResponse.json(
        { error: 'Failed to parse JSON from Gemini response' },
        { status: 500 }
      )
    }

    return NextResponse.json({ parsed })

  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err)
    console.error('Parse schedule error:', errorMessage)
    return NextResponse.json(
      { error: `Internal server error: ${errorMessage}` },
      { status: 500 }
    )
  }
}