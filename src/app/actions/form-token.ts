'use server';

import { createFormStartToken } from '@/lib/spam-guard';

export async function issueFormTokenAction(): Promise<string> {
  return createFormStartToken();
}

