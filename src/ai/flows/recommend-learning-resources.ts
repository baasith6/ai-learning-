'use server';

/**
 * @fileOverview AI flow to generate comprehensive study notes and curate learning resources for a topic.
 *
 * - recommendLearningResources - Function to generate notes and curate resources.
 * - RecommendLearningResourcesInput - Input type for the function.
 * - RecommendLearningResourcesOutput - Output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResourceSchema = z.object({
  title: z.string().describe('Clear title for the resource.'),
  url: z.string().describe('The URL to the resource or a search query link.'),
});

const RecommendLearningResourcesInputSchema = z.object({
  skill: z.string().describe('The skill for which to recommend resources.'),
  milestone: z.string().describe('The specific milestone within the skill.'),
  topic: z.string().describe('The specific topic within the milestone.'),
});
export type RecommendLearningResourcesInput = z.infer<typeof RecommendLearningResourcesInputSchema>;

const RecommendLearningResourcesOutputSchema = z.object({
  notes: z.string().describe('Comprehensive study notes, cheat sheets, or key concepts for this topic in Markdown format.'),
  videoReferences: z.array(ResourceSchema).describe('Relevant video tutorials or YouTube search links.'),
  documentation: z.array(ResourceSchema).describe('Official documentation or deep-dive technical guides.'),
  articles: z.array(ResourceSchema).describe('Helpful blog posts, tutorials, or articles.'),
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
  prompt: `You are an AI learning expert. Your goal is to help a student master a specific topic within a larger skill journey.

  Skill: {{{skill}}}
  Milestone: {{{milestone}}}
  Topic: {{{topic}}}

  Please provide:
  1. Detailed Study Notes: A comprehensive summary of the key concepts, syntax (if applicable), and "gotchas" for this topic. Use Markdown formatting.
  2. Video References: 2-3 links to high-quality video content (e.g., specific YouTube videos or YouTube search links).
  3. Official Documentation: 1-2 links to the most authoritative documentation available for this topic.
  4. Articles: 2-3 high-quality blog posts or tutorials.

  For URLs that you don't know exactly, generate a relevant Google or YouTube search URL.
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
