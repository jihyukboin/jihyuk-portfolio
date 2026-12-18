import 'server-only';
import OpenAI from 'openai';
import { CHAT_MODEL, MAX_OUTPUT_TOKENS } from './contracts';
import { getChatInstructions } from './prompt';

function getClient() {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    throw new Error('OPENAI_API_KEY 환경 변수가 필요합니다.');
  }
  // 재시도로 생성 요청이 중복되거나 토큰 예약을 초과하지 않게 합니다.
  return new OpenAI({ maxRetries: 0, timeout: 90_000 });
}

export async function responseInput(
  question: string,
  previousResponseId: string | null
) {
  return {
    model: CHAT_MODEL,
    // previous_response_id는 instructions를 상속하지 않으므로 매번 전달합니다.
    instructions: await getChatInstructions(),
    input: question,
    previous_response_id: previousResponseId,
    reasoning: { effort: 'none' as const }
  };
}

export async function countInputTokens(
  input: Awaited<ReturnType<typeof responseInput>>
) {
  const result = await getClient().responses.inputTokens.count(input, {
    timeout: 15_000
  });
  if (!Number.isSafeInteger(result.input_tokens) || result.input_tokens < 0) {
    throw new Error('입력 토큰 수를 확인하지 못했습니다.');
  }
  return result.input_tokens;
}

export function createResponse(
  input: Awaited<ReturnType<typeof responseInput>>
) {
  return getClient().responses.create({
    ...input,
    max_output_tokens: MAX_OUTPUT_TOKENS,
    store: true
  });
}

export function definitelyUnbilled(error: unknown) {
  return (
    error instanceof OpenAI.APIError &&
    error.status !== undefined &&
    [400, 401, 403, 404, 422, 429].includes(error.status)
  );
}
