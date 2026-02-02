'use server';

/**
 * @fileOverview AI flow to generate structured, high-quality study materials and curate learning resources.
 *
 * - recommendLearningResources - Function to generate structured sections and curate resources.
 * - RecommendLearningResourcesInput - Input type for the function.
 * - RecommendLearningResourcesOutput - Output type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResourceSchema = z.object({
  title: z.string().describe('Clear title for the resource.'),
  url: z.string().describe('The URL to the resource or a search query link.'),
});

const NoteSectionSchema = z.object({
  title: z.string().describe('A concise title for this section of the notes.'),
  content: z.string().describe('The main content. For "list" type, provide a newline-separated list. For "code", provide just the code snippet.'),
  type: z.enum(['text', 'code', 'list', 'tip', 'warning']).describe('The format/importance of this section.'),
});

const RecommendLearningResourcesInputSchema = z.object({
  skill: z.string().describe('The skill for which to recommend resources.'),
  milestone: z.string().describe('The specific milestone within the skill.'),
  topic: z.string().describe('The specific topic within the milestone.'),
});
export type RecommendLearningResourcesInput = z.infer<typeof RecommendLearningResourcesInputSchema>;

const RecommendLearningResourcesOutputSchema = z.object({
  sections: z.array(NoteSectionSchema).describe('Logical, bite-sized sections for learning the topic.'),
  videoReferences: z.array(ResourceSchema).describe('Relevant video tutorials.'),
  documentation: z.array(ResourceSchema).describe('Official documentation or deep-dive guides.'),
  articles: z.array(ResourceSchema).describe('Helpful blog posts or tutorials.'),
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

  Please provide a structured set of study notes divided into logical sections. 
  Each section should have a type:
  - 'text': For descriptive content or explanations.
  - 'code': For syntax examples or implementation details.
  - 'list': For key takeaways or steps.
  - 'tip': For best practices or helpful shortcuts.
  - 'warning': For common mistakes or pitfalls ("gotchas").

  Also provide:
  1. Video References: 2-3 links to high-quality video content (YouTube).
  2. Official Documentation: 1-2 links to the authoritative documentation.
  3. Articles: 2-3 high-quality blog posts.

  Be concise but thorough. Ensure the content is easy to read and logically organized.`,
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
