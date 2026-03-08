import { HalfThoughtProcessorAgent, OutputFormat } from '@/lib/agents/specialized/half-thought-processor';
import { bedrockClient } from '@/lib/aws/bedrock';

// Mock the Bedrock client
jest.mock('@/lib/aws/bedrock', () => ({
    bedrockClient: {
        invokeFallbackModel: jest.fn(),
    },
}));

describe('HalfThoughtProcessorAgent', () => {
    let agent: HalfThoughtProcessorAgent;

    beforeEach(() => {
        agent = new HalfThoughtProcessorAgent();
        jest.clearAllMocks();
    });

    describe('execute', () => {
        it('should transform raw input into a polished thread', async () => {
            // Mock the LLM response
            const mockLlmResponse = JSON.stringify({
                intent: {
                    mainMessage: "The importance of continuous learning in tech",
                    targetAudience: "Tech professionals",
                    tone: "Professional and encouraging",
                },
                text: "Continuous learning is critical. Tech evolves fast. Don't fall behind.",
                format: "thread",
                structure: {
                    sections: [{ content: "Test", type: "body" }],
                    flow: "single section",
                    hooks: []
                },
                improvements: [
                    {
                        original: "learn stuff",
                        enhanced: "continuous learning is critical",
                        reason: "More professional tone",
                    },
                ],
                confidenceScore: 0.9,
            });

            // Need to mock two calls, one for extractIntent, one for processRawInput
            (bedrockClient.invokeFallbackModel as jest.Mock).mockResolvedValueOnce(JSON.stringify({
                mainMessage: "continuous learning",
                keyPoints: [],
                tone: "neutral",
                purpose: "inform"
            })).mockResolvedValueOnce(mockLlmResponse);

            const input = {
                subtaskId: 'test-1',
                data: {
                    rawInput: 'gotta keep learning in tech. things change too fast. dont wanna fall behind.',
                    outputFormat: 'thread' as OutputFormat,
                },
            };

            const result = await agent.execute(input);

            // Verify the result matches our mock
            expect(result.success).toBe(true);
            expect(result.data.text).toBe("Continuous learning is critical. Tech evolves fast. Don't fall behind.");
            expect(result.metadata.intent.mainMessage).toBe('continuous learning');

            // Verify bedrock client was called with correct parameters
            expect(bedrockClient.invokeFallbackModel).toHaveBeenCalledTimes(2);
            const callArgs1 = (bedrockClient.invokeFallbackModel as jest.Mock).mock.calls[0][0];
            const callArgs2 = (bedrockClient.invokeFallbackModel as jest.Mock).mock.calls[1][0];
            expect(callArgs1).toContain('gotta keep learning in tech');
            expect(callArgs2).toContain('gotta keep learning in tech');
        });

        it('should handle errors gracefully', async () => {
            // Mock an error from the LLM
            (bedrockClient.invokeFallbackModel as jest.Mock).mockRejectedValue(new Error('LLM Failed'));

            const input = {
                subtaskId: 'test-2',
                data: {
                    rawInput: 'some thought',
                    outputFormat: 'post' as OutputFormat,
                },
            };

            const result = await agent.execute(input);
            expect(result.success).toBe(false);
            expect(result.metadata.error).toBe('LLM Failed');
        });

        it('should apply voice profile when provided', async () => {
            const mockLlmResponse = JSON.stringify({
                text: "Hey! Test.",
                format: "post",
                structure: {
                    sections: [{ content: "Test", type: "body" }],
                    flow: "single section",
                    hooks: []
                },
                improvements: [],
            });

            (bedrockClient.invokeFallbackModel as jest.Mock).mockResolvedValueOnce(JSON.stringify({
                mainMessage: "testing",
                keyPoints: [],
                tone: "neutral",
                purpose: "inform"
            })).mockResolvedValueOnce(mockLlmResponse);

            const input = {
                subtaskId: 'test-3',
                data: {
                    rawInput: 'just testing',
                    outputFormat: 'post' as OutputFormat,
                    voiceProfile: {
                        vocabulary: ['Hey!', 'Awesome'],
                    }
                },
            };

            await agent.execute(input);

            const callArgs = (bedrockClient.invokeFallbackModel as jest.Mock).mock.calls[1][0];
            expect(callArgs).toContain('Hey!');
            expect(callArgs).toContain('Awesome');
        });
    });
});
