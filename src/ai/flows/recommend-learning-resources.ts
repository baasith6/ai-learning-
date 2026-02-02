'use server';

/**
 * @fileOverview AI flow to recommend learning resources for a given milestone and topic.
 *
 * - recommendLearningResources - Function to recommend learning resources.
 * - RecommendLearningResourcesInput - Input type for the recommendLearningResources function.
 * - RecommendLearningResourcesOutput - Output type for the recommendLearningResources function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendLearningResourcesInputSchema = z.object({
  skill: z.string().describe('The skill for which to recommend resources.'),
  milestone: z.string().describe('The specific milestone within the skill.'),
  topic: z.string().describe('The specific topic within the milestone.'),
});
export type RecommendLearningResourcesInput = z.infer<typeof RecommendLearningResourcesInputSchema>;

const RecommendLearningResourcesOutputSchema = z.object({
  resources: z
    .array(z.string())
    .describe('A list of recommended learning resources (e.g., articles, videos, tutorials).'),
});
export type RecommendLearningResourcesOutput = z.infer<typeof RecommendLearningResourcesOutputSchema>;

export async function recommendLearningResources(
  input: RecommendLearningResourcesInput
): Promise<RecommendLearningResourcesOutput> {
  return recommendLearningResourcesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendLearningResourcesPrompt',
  input: {schema: RecommendLearningResourcesInputSchema},
  output: {schema: RecommendLearningResourcesOutputSchema},
  prompt: `You are an AI learning resource recommendation expert.

  Given a skill, milestone, and topic, you will recommend relevant learning resources.

  Skill: {{{skill}}}
  Milestone: {{{milestone}}}
  Topic: {{{topic}}}

  Recommend at least 3 learning resources. Provide only a list of resources as a string array.
  Example: ["resource 1", "resource 2", "resource 3"]
  `,
});

const recommendLearningResourcesFlow = ai.defineFlow(
  {
    name: 'recommendLearningResourcesFlow',
    inputSchema: RecommendLearningResourcesInputSchema,
    outputSchema: RecommendLearningResourcesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
