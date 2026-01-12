import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { WireframeScreen } from '@/lib/schema'
import {
    ProductCritique,
    MVPVariantsAnalysis,
    UserFlow,
    MissingStateReport,
    FullAnalysis
} from '@/lib/analysisTypes'
import { CRITIQUE_SYSTEM_PROMPT, CRITIQUE_USER_PROMPT } from '@/lib/productCritique'
import { MVP_SYSTEM_PROMPT, MVP_USER_PROMPT } from '@/lib/mvpVariants'
import { FLOW_SYSTEM_PROMPT, FLOW_USER_PROMPT } from '@/lib/flowAnalyzer'
import { MISSING_STATES_SYSTEM_PROMPT, MISSING_STATES_USER_PROMPT } from '@/lib/missingStates'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
})

// ============================================
// INDIVIDUAL ENGINE RUNNERS
// ============================================

async function runCritique(prompt: string, schema: string): Promise<ProductCritique | null> {
    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: CRITIQUE_SYSTEM_PROMPT },
                { role: 'user', content: CRITIQUE_USER_PROMPT(prompt, schema) },
            ],
            temperature: 0.7,
            response_format: { type: 'json_object' },
        })

        const content = completion.choices[0]?.message?.content
        return content ? JSON.parse(content) : null
    } catch (error) {
        console.error('Critique engine error:', error)
        return null
    }
}

async function runMVPVariants(prompt: string, schema: string): Promise<MVPVariantsAnalysis | null> {
    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: MVP_SYSTEM_PROMPT },
                { role: 'user', content: MVP_USER_PROMPT(prompt, schema) },
            ],
            temperature: 0.7,
            response_format: { type: 'json_object' },
        })

        const content = completion.choices[0]?.message?.content
        return content ? JSON.parse(content) : null
    } catch (error) {
        console.error('MVP variants engine error:', error)
        return null
    }
}

async function runFlowAnalysis(prompt: string, schema: string): Promise<UserFlow | null> {
    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: FLOW_SYSTEM_PROMPT },
                { role: 'user', content: FLOW_USER_PROMPT(prompt, schema) },
            ],
            temperature: 0.5,
            response_format: { type: 'json_object' },
        })

        const content = completion.choices[0]?.message?.content
        return content ? JSON.parse(content) : null
    } catch (error) {
        console.error('Flow analysis engine error:', error)
        return null
    }
}

async function runMissingStates(prompt: string, schema: string): Promise<MissingStateReport | null> {
    try {
        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: MISSING_STATES_SYSTEM_PROMPT },
                { role: 'user', content: MISSING_STATES_USER_PROMPT(prompt, schema) },
            ],
            temperature: 0.5,
            response_format: { type: 'json_object' },
        })

        const content = completion.choices[0]?.message?.content
        return content ? JSON.parse(content) : null
    } catch (error) {
        console.error('Missing states engine error:', error)
        return null
    }
}

// ============================================
// MAIN API ROUTE
// ============================================

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { prompt, schema } = body as {
            prompt: string
            schema: WireframeScreen
        }

        if (!prompt || !schema) {
            return NextResponse.json(
                { error: 'Prompt and schema are required' },
                { status: 400 }
            )
        }

        const schemaString = JSON.stringify(schema, null, 2)

        // Run all engines in parallel
        const [critique, mvpVariants, flow, missingStates] = await Promise.all([
            runCritique(prompt, schemaString),
            runMVPVariants(prompt, schemaString),
            runFlowAnalysis(prompt, schemaString),
            runMissingStates(prompt, schemaString),
        ])

        const analysis: FullAnalysis = {
            critique,
            mvpVariants,
            flow,
            missingStates,
            timestamp: new Date().toISOString(),
        }

        return NextResponse.json({ analysis })
    } catch (error) {
        console.error('Analyze API error:', error)
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}
