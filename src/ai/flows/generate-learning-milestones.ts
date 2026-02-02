'use server';
/**
 * @fileOverview Generates learning milestones and topics for a given skill.
 *
 * - generateLearningMilestones - A function that generates learning milestones and topics.
 * - GenerateLearningMilestonesInput - The input type for the generateLearningMilestones function.
 * - GenerateLearningMilestonesOutput - The return type for the generateLearningMilestones function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLearningMilestonesInputSchema = z.object({
  skill: z.string().describe('The skill to learn.'),
});
export type GenerateLearningMilestonesInput = z.infer<typeof GenerateLearningMilestonesInputSchema>;

const GenerateLearningMilestonesOutputSchema = z.object({
  milestones: z.array(
    z.object({
      name: z.string().describe('The name of the milestone.'),
      topics: z.array(z.string()).describe('The list of topics for the milestone.'),
      resources: z.array(z.string()).optional().describe('Recommended learning resources for each topic.'),
    })
  ).describe('The generated learning milestones and topics.'),
});
export type GenerateLearningMilestonesOutput = z.infer<typeof GenerateLearningMilestonesOutputSchema>;

export async function generateLearningMilestones(
  input: GenerateLearningMilestonesInput
): Promise<GenerateLearningMilestonesOutput> {
  return generateLearningMilestonesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLearningMilestonesPrompt',
  input: {schema: GenerateLearningMilestonesInputSchema},
  output: {schema: GenerateLearningMilestonesOutputSchema},
  prompt: `You are an AI learning path generator. You will generate a set of milestones and topics for a given skill.

Skill: {{{skill}}}

Generate a list of milestones with associated topics for the given skill. Each milestone should have a name and a list of topics. Return a JSON object that matches the following schema:

${JSON.stringify(GenerateLearningMilestonesOutputSchema.shape, null, 2)}`,
});

const generateLearningMilestonesFlow = ai.defineFlow(
  {
    name: 'generateLearningMilestonesFlow',
    inputSchema: GenerateLearningMilestonesInputSchema,
    outputSchema: GenerateLearningMilestonesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
