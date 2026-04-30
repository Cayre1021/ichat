export async function streamChat({ provider, apiKey, baseUrl, model, messages, systemPrompt, onChunk, onDone, onError, signal }) {
  try {
    if (provider === 'anthropic') {
      return await streamAnthropic({ apiKey, baseUrl, model, messages, systemPrompt, onChunk, onDone, onError, signal });
    }
    return await streamOpenAI({ apiKey, baseUrl, model, messages, systemPrompt, onChunk, onDone, onError, signal });
  } catch (err) {
    onError?.(err);
  }
}

async function streamOpenAI({ apiKey, baseUrl, model, messages, systemPrompt, onChunk, onDone, onError, signal }) {
  const body = {
    model,
    stream: true,
    messages: [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      ...messages.map(m => ({ role: m.role, content: m.content })),
    ],
  };

  const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    const err = await response.text().catch(() => response.statusText);
    throw new Error(`API error ${response.status}: ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') continue;
      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content || '';
        if (content) onChunk?.(content);
      } catch { /* skip parse errors for incomplete chunks */ }
    }
  }
  onDone?.();
}

async function streamAnthropic({ apiKey, baseUrl, model, messages, systemPrompt, onChunk, onDone, onError, signal }) {
  const body = {
    model,
    stream: true,
    max_tokens: 4096,
    ...(systemPrompt ? { system: systemPrompt } : {}),
    messages: messages.map(m => ({ role: m.role, content: m.content })),
  };

  const response = await fetch(`${baseUrl.replace(/\/+$/, '')}/v1/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    const err = await response.text().catch(() => response.statusText);
    throw new Error(`API error ${response.status}: ${err}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data: ')) continue;
      try {
        const parsed = JSON.parse(trimmed.slice(6));
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          onChunk?.(parsed.delta.text);
        }
      } catch { /* skip */ }
    }
  }
  onDone?.();
}
