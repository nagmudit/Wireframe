import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { WireframeScreen, validateSchema } from '@/lib/schema'
import { ImprovementAction } from '@/lib/improvementTypes'
import { IMPROVEMENT_SYSTEM_PROMPT, generateImprovementPrompt } from '@/lib/improvementPrompt'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { schema, action } = body as {
            schema: WireframeScreen
            action: ImprovementAction
        }

        if (!schema || !action) {
            return NextResponse.json(
                { error: 'Schema and action are required' },
                { status: 400 }
            )
        }

        // Generate the improvement prompt
        const userPrompt = generateImprovementPrompt(schema, action)

        // Call OpenAI
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: IMPROVEMENT_SYSTEM_PROMPT },
                { role: 'user', content: userPrompt },
            ],
            temperature: 0.3, // Lower for deterministic edits
            response_format: { type: 'json_object' },
        })

        const content = completion.choices[0]?.message?.content
        if (!content) {
            return NextResponse.json(
                { error: 'No response from LLM' },
                { status: 500 }
            )
        }

        // Parse and validate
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

        return NextResponse.json({
            screen: validated,
            appliedAction: action.id,
        })
    } catch (error) {
        console.error('Improve API error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}
