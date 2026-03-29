import { Roadmap } from '@/types/roadmap';

/**
 * Scout Agent function.
 * Appends intelligent search links for YouTube and LeetCode based on the topic and resources.
 */
export async function augmentWithScoutLinks(roadmap: Roadmap): Promise<Roadmap> {
  const augmentedSteps = roadmap.steps.map((step) => {
    const enrichedResources = step.resources_needed.map((res) => {
      const query = encodeURIComponent(`${step.topic} ${res}`);
      if (res.toLowerCase().includes('leetcode') || step.topic.toLowerCase().includes('algorithm')) {
        return `${res} (Search: https://leetcode.com/problemset/all/?search=${encodeURIComponent(step.topic)})`;
      }
      return `${res} (Tutorial: https://www.youtube.com/results?search_query=${query})`;
    });

    return {
      ...step,
      resources_needed: enrichedResources,
    };
  });

  return {
    ...roadmap,
    steps: augmentedSteps,
  };
}
