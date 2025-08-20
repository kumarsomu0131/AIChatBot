import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// ...existing code...
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json({ error: 'Invalid content type' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const query = (body && body.query) ?? null;
    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid "query" in request body' }, { status: 400 });
    }

    // Use a valid model name you have access to. Replace 'gpt-4o-mini' if needed.
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: query }],
    });

    const content = completion.choices?.[0]?.message?.content ?? null;
    return NextResponse.json({ response: content });
  } catch (err) {
    const e = err as any;
    const status = e?.response?.status || 500;
    const message = e?.response?.data?.error?.message || e?.message || 'OpenAI request failed';
    return NextResponse.json({ error: message }, { status });
  }
}
