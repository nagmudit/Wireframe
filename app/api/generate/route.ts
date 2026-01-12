import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { validateSchema, WireframeScreen } from '@/lib/schema'
import { SYSTEM_PROMPT, EDIT_SYSTEM_PROMPT, buildEditPrompt } from '@/lib/promptToSchema'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { prompt, existingSchema } = body as {
            prompt: string
            existingSchema?: WireframeScreen
        }

        if (!prompt || typeof prompt !== 'string') {
            return NextResponse.json(
                { error: 'Prompt is required' },
                { status: 400 }
            )
        }

        // Determine if this is a new generation or an edit
        const isEdit = !!existingSchema
        const systemPrompt = isEdit ? EDIT_SYSTEM_PROMPT : SYSTEM_PROMPT
        const userMessage = isEdit
            ? buildEditPrompt(JSON.stringify(existingSchema, null, 2), prompt)
            : prompt

        // Call OpenAI
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
            ],
            temperature: 0.3, // Lower temperature for deterministic output
            response_format: { type: 'json_object' },
        })

        const content = completion.choices[0]?.message?.content
        if (!content) {
            return NextResponse.json(
                { error: 'No response from LLM' },
                { status: 500 }
            )
        }

        // Parse and validate the response
        let parsed: unknown
        try {
            parsed = JSON.parse(content)
        } catch {
            return NextResponse.json(
                { error: 'Invalid JSON response from LLM', raw: content },
                { status: 500 }
            )
        }

        // Validate against schema
        const validated = validateSchema(parsed)
        if (!validated) {
            return NextResponse.json(
                { error: 'Response does not match wireframe schema', raw: parsed },
                { status: 500 }
            )
        }

        return NextResponse.json({ screen: validated })
    } catch (error) {
        console.error('Generate API error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}
