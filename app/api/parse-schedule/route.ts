import { NextResponse } from 'next/server'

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

    const openaiKey = process.env.OPENAI_API_KEY
    if (!openaiKey) {
      console.error('OPENAI_API_KEY not set')
      return NextResponse.json(
        { error: 'Server misconfigured: OpenAI API key missing' },
        { status: 500 }
      )
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `I am a software engineer preparing for technical interviews. Parse the attached image of a schedule/planner and extract the following information as valid JSON with exactly this structure:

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
  },
  "sparkTopics": [
    "string"
  ],
  "behavioralTopics": [
    "string"
}`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${file.type};base64,${base64}`,
                  detail: 'high',
                },
              },
            ],
          },
        ],
        temperature: 0.2,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      console.error('OpenAI error:', err)
      return NextResponse.json({ error: `OpenAI API error: ${err}` }, { status: 500 })
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || ''

    // Try to find JSON in the response
    const jsonMatch = content.match(/\{[.\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json(
        { error: 'No JSON found in OpenAI response' },
        { status: 500 }
      )
    }

    let parsed: any
    try {
      parsed = JSON.parse(jsonMatch[0])
    } catch {
      return NextResponse.json(
        { error: 'Failed to parse JSON from OpenAI response' },
        { status: 500 }
      )
    }

    return NextResponse.json({ parsed })

  } catch (err) {
    console.error('Parse schedule error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
