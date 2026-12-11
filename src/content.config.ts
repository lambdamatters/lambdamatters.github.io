import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file, glob } from 'astro/loaders';

const reports = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reports' }),
  schema: z.object({
    reportNumber: z.string(),
    reportType: z.string().default('Technical Report'),
    title: z.string(),
    author: z.string(),
    authorUrl: z.string().optional(),
    coAuthors: z.array(z.object({
      name: z.string(),
      url: z.string().optional(),
    })).optional(),
    institution: z.string().default('LambdaMatters'),
    date: z.string(),
    formattedDate: z.string().optional(),
    disciplines: z.string(),
    summary: z.string().optional(),
    ogImage: z.string().optional(),
    metricsTitle: z.string().optional(),
    metrics: z.array(z.object({
      num: z.string(),
      label: z.string(),
    })),
    downloadUrl: z.string().optional(),
    repoUrl: z.string().optional(),
    repoLabel: z.string().optional(),
    authorEssayUrl: z.string().optional(),
    authorEssayLabel: z.string().optional(),
    benchmarkUrl: z.string().optional(),
    benchmarkLabel: z.string().optional(),
    isComingSoon: z.boolean().default(false),
    comingSoonText: z.string().optional(),
    tableData: z.object({
      title: z.string(),
      headers: z.array(z.string()),
      rows: z.array(z.array(z.string())),
      caption: z.string().optional(),
    }).optional(),
    references: z.array(z.string()).optional(),
    bibtex: z.string().optional(),
    bibtexId: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: file('./src/content/projects.yaml'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    titleUrl: z.string(),
    tag: z.string(),
    description: z.string(),
    features: z.array(
      z.object({
        label: z.string(),
        text: z.string(),
      })
    ),
    links: z.array(
      z.object({
        label: z.string(),
        url: z.string(),
      })
    ),
  }),
});

export const collections = { reports, projects };
