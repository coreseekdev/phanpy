import { api } from './api';
import store from './store';

import type { mastodon } from 'masto';

// Mock data to test timeline access controls
const MOCK_INSTANCES: Record<string, string> = {
  'disabled.example.com': 'disabled',
  'authenticated.example.com': 'authenticated',
};

interface InstanceInfo {
  configuration?: {
    timelinesAccess?: Record<string, Record<string, string>>;
  };
  [key: string]: unknown;
}

async function getInstanceInfo(
  masto: mastodon.rest.Client,
  instance?: string,
): Promise<InstanceInfo | null> {
  const instances = store.local.getJSON<Record<string, InstanceInfo>>('instances') || {};
  let instanceInfo = instances[instance?.toLowerCase() ?? ''];

  const timelinesAccess = instanceInfo?.configuration?.timelinesAccess;
  if (!timelinesAccess) {
    const freshInfo = await masto.v2.instance.fetch().catch(() => null) as InstanceInfo | null;
    if (freshInfo) {
      instanceInfo = freshInfo;
      instances[instance?.toLowerCase() ?? ''] = freshInfo;
      store.local.setJSON('instances', instances);
    }
  }

  return instanceInfo ?? null;
}

interface TimelineAccessOptions {
  feed?: string;
  feedType?: string;
  feeds?: Array<{ feed: string; feedType: string }>;
  instance?: string;
}

// Check timeline access
// - feed: liveFeeds, hashtagFeeds, trendingLinkFeeds
// - feedType: local, remote
// - feeds: array of {feed, feedType} for batch checking
// - instance: optional, defaults to current instance from api()
export async function checkTimelineAccess({
  feed,
  feedType,
  feeds,
  instance,
}: TimelineAccessOptions): Promise<string | Record<string, string>> {
  const { masto, instance: currentInstance } = api({ instance });
  const instanceName = instance || currentInstance;

  try {
    const mockInstance = MOCK_INSTANCES[instanceName?.toLowerCase()];

    // Batch check
    if (feeds) {
      if (mockInstance) {
        const result: Record<string, string> = {};
        feeds.forEach(({ feed: f, feedType: ft }) => {
          result[`${f}_${ft}`] = mockInstance;
        });
        return result;
      }

      const instanceInfo = await getInstanceInfo(masto, instanceName);
      const result: Record<string, string> = {};
      feeds.forEach(({ feed: f, feedType: ft }) => {
        result[`${f}_${ft}`] =
          instanceInfo?.configuration?.timelinesAccess?.[f]?.[ft] || 'public';
      });
      return result;
    }

    // Single check
    if (mockInstance) return mockInstance;

    const instanceInfo = await getInstanceInfo(masto, instanceName);
    const accessLevel =
      instanceInfo?.configuration?.timelinesAccess?.[feed!]?.[feedType!];
    return accessLevel || 'public';
  } catch (e) {
    return feeds ? {} : 'public';
  }
}
