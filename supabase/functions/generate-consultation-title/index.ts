import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { 
      headers: { 
        'Access-Control-Allow-Origin': '*', 
        'Access-Control-Allow-Headers': '*' 
      } 
    })
  }

  try {
    const { transcript } = await req.json()

    const systemPrompt = `Generate a concise, meaningful title for this medical consultation. 
    
Rules:
- Maximum 60 characters
- Focus on the main presenting complaint or issue
- Use medical terminology appropriately
- Be specific but concise
- Examples: "Chest pain consultation", "Hypertension follow-up", "Diabetes review"

Extract the key issue from the transcript and create a clear title.`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: transcript.substring(0, 1000) } // First 1000 chars
        ],
        temperature: 0.3,
        max_tokens: 50
      })
    })

    const data = await response.json()
    const title = data.choices[0].message.content.trim().replace(/['"]/g, '')

    return new Response(
      JSON.stringify({ title }),
      { 
        headers: { 
          'Content-Type': 'application/json', 
          'Access-Control-Allow-Origin': '*' 
        } 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 
          'Content-Type': 'application/json', 
          'Access-Control-Allow-Origin': '*' 
        } 
      }
    )
  }
})
