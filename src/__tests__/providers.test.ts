import { FREE_MODEL, PROVIDERS, getProvider } from '@/lib/providers';
import pkg from '../../package.json';

describe('providers', () => {
  it('lists Google Gemini as the only AI company', () => {
    expect(PROVIDERS.map((p) => p.id)).toEqual(['gemini']);
    expect(getProvider('gemini').name).toBe('Google Gemini');
  });

  it('runs the free trial on a Gemini model', () => {
    expect(FREE_MODEL).toMatch(/^gemini-/);
  });

  // Coaches can no longer bring their own key, so these SDKs would only add weight to every
  // visit to the Plans and Ask pages. Add one back only with a screen that uses it.
  it.each(['@anthropic-ai/sdk', 'openai', '@huggingface/inference'])(
    'does not depend on %s',
    (name) => {
      expect(Object.keys(pkg.dependencies)).not.toContain(name);
    },
  );
});
