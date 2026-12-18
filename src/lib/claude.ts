import { GoogleGenerativeAI } from '@google/generative-ai';
import { jsonrepair } from 'jsonrepair';
import type { Message, TeamProfile, TrainingPlan, AIProviderConfig } from '@/types';
import { buildSystemPrompt, buildTrainingPlanPrompt } from './prompts';
import { FREE_MODEL } from './providers';
import type { ContextMessage } from './context';
import { getFreeKey } from './free-key';
import { screenCoachReply, screenUserMessage } from './guardrails';
import {
  getFreePlansLeft,
  getFreeQuestionsLeft,
  spendFreePlan,
  spendFreeQuestion,
} from './storage';

const MAX_CONTEXT_MESSAGES = 20;

export const FREE_LIMIT_MESSAGE =
  'You have used your free questions. A coach subscription with more is coming soon.';

export const FREE_PLAN_LIMIT_MESSAGE =
  'You have used your free training plans. A coach subscription with more is coming soon.';

// Every call is a free-trial call: it runs on Gemini's cheapest model with the key baked in at
// build time, whatever was saved. The count is checked before the call and only spent once it
// succeeds.
async function withFreeAllowance<T>(
  config: AIProviderConfig,
  kind: 'question' | 'plan',
  run: (resolved: AIProviderConfig) => Promise<T>,
): Promise<T> {
  const key = getFreeKey();
  if (!key) throw new Error('Free questions are not available right now.');
  const isPlan = kind === 'plan';
  if ((isPlan ? getFreePlansLeft() : getFreeQuestionsLeft()) <= 0) {
    throw new Error(isPlan ? FREE_PLAN_LIMIT_MESSAGE : FREE_LIMIT_MESSAGE);
  }
  const result = await run({ ...config, provider: 'gemini', apiKey: key, model: FREE_MODEL });
  if (isPlan) spendFreePlan();
  else spendFreeQuestion();
  return result;
}

// ─── Validation ───────────────────────────────────────────────────────────────

function validateTrainingPlan(parsed: unknown): Omit<TrainingPlan, 'generatedAt'> {
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Invalid training plan: expected an object');
  }
  const p = parsed as Record<string, unknown>;
  if (typeof p.weeklyGoal !== 'string') {
    throw new Error('Invalid training plan: weeklyGoal must be a string');
  }
  if (!Array.isArray(p.sessions)) {
    throw new Error('Invalid training plan: sessions must be an array');
  }
  return p as Omit<TrainingPlan, 'generatedAt'>;
}

// Even when told to reply with JSON only, models sometimes wrap it in a ```json fence or add a
// sentence around it, so parse the outermost {...} span and repair near-valid JSON.
function parsePlanJson(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  const json = start !== -1 && end > start ? text.slice(start, end + 1) : text;
  try {
    return JSON.parse(json);
  } catch {
    return JSON.parse(jsonrepair(json));
  }
}

// ─── Gemini ───────────────────────────────────────────────────────────────────

async function sendMessageGemini(
  config: AIProviderConfig,
  history: Message[],
  newUserMessage: string,
  teamProfile: TeamProfile | null,
  contextMessages: ContextMessage[] = [],
): Promise<string> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({
    model: config.model,
    systemInstruction: buildSystemPrompt(teamProfile),
  });
  const context = history.slice(-MAX_CONTEXT_MESSAGES);
  const chat = model.startChat({
    history: [
      ...contextMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      ...context.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    ],
  });
  const result = await chat.sendMessage(newUserMessage);
  return result.response.text();
}

async function generateTrainingPlanGemini(
  config: AIProviderConfig,
  teamProfile: TeamProfile,
  contextMessages: ContextMessage[] = [],
): Promise<TrainingPlan> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({
    model: config.model,
    systemInstruction: buildSystemPrompt(teamProfile),
    generationConfig: { responseMimeType: 'application/json' },
  });
  const result = await model.generateContent({
    contents: [
      ...contextMessages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      { role: 'user', parts: [{ text: buildTrainingPlanPrompt(teamProfile) }] },
    ],
  });
  const plan = validateTrainingPlan(parsePlanJson(result.response.text()));
  return { ...plan, generatedAt: new Date() };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function sendMessage(
  savedConfig: AIProviderConfig,
  history: Message[],
  newUserMessage: string,
  teamProfile: TeamProfile | null,
  contextMessages: ContextMessage[] = [],
): Promise<string> {
  const blockedReply = screenUserMessage(newUserMessage);
  if (blockedReply) return blockedReply;
  const reply = await withFreeAllowance(savedConfig, 'question', (resolved) =>
    sendMessageGemini(resolved, history, newUserMessage, teamProfile, contextMessages),
  );
  return screenCoachReply(reply);
}

export async function generateTrainingPlan(
  savedConfig: AIProviderConfig,
  teamProfile: TeamProfile,
  contextMessages: ContextMessage[] = [],
): Promise<TrainingPlan> {
  return withFreeAllowance(savedConfig, 'plan', (resolved) =>
    generateTrainingPlanGemini(resolved, teamProfile, contextMessages),
  );
}
